import * as THREE from 'three';
import { createTerrainGeometry } from './terrain';
import { createRocks } from './rocks';
import { createDust } from './dust';
import { createSky } from './sky';
import { marsMaterial, type SharedUniforms } from './materials';
import { heightAt } from './noise';
import type { QualitySettings } from './quality';

interface Pose {
  pos: [number, number, number]; // y is height above ground
  look: [number, number, number];
  fov: number;
}

// Journey keyframes, one per scroll stage: hero, surface travel, foundation (look down), desktop wallpaper.
const journey: Pose[] = [
  { pos: [0, 1.55, 6], look: [-40, 6, -200], fov: 46 },
  { pos: [-1.5, 2.1, -46], look: [-80, 4, -260], fov: 50 },
  { pos: [3, 2.4, -58], look: [10, -2, -90], fov: 54 },
  { pos: [8, 26, -20], look: [-160, 40, -900], fov: 44 },
];
// The closing panorama, looking west into the setting sun.
const horizonPose: Pose = { pos: [10, 3.2, -128], look: [180, 10, -560], fov: 40 };

const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();
const ease = (t: number) => t * t * (3 - 2 * t);

export class MarsScene {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(46, 1, 0.1, 12000);
  private sun = new THREE.DirectionalLight(0xffdcc0, 3.1);
  private hemi = new THREE.HemisphereLight(0xc48a62, 0x3a1c10, 0.85);
  private shared: SharedUniforms = {
    uSunDir: { value: new THREE.Vector3() },
    uDusk: { value: 0 },
    uTime: { value: 0 },
  };
  private sky: THREE.Mesh;
  private dust?: THREE.Points;
  private journeyT = 0;
  private horizonT = 0;
  private pointer = new THREE.Vector2();
  private pointerSmooth = new THREE.Vector2();
  private lastShadowPos = new THREE.Vector3(1e9, 0, 0);
  private dpr = 1;
  private slowFrames = 0;
  private frames = 0;
  private dirty = true;
  active = true;
  animated: boolean;
  onFirstFrame?: () => void;
  onLost?: () => void;

  constructor(
    private canvas: HTMLCanvasElement,
    q: QualitySettings,
    animated: boolean,
  ) {
    this.animated = animated;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: q.tier !== 'low',
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.dpr = Math.min(window.devicePixelRatio, q.dprCap);
    this.renderer.setPixelRatio(this.dpr);

    if (q.shadowSize) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.shadowMap.autoUpdate = false; // the world is static: re-render shadows only when the camera moves
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(q.shadowSize, q.shadowSize);
      const c = this.sun.shadow.camera;
      c.left = -70;
      c.right = 70;
      c.top = 70;
      c.bottom = -70;
      c.near = 1;
      c.far = 600;
      this.sun.shadow.bias = -0.0008;
      this.sun.shadow.normalBias = 0.12;
    }

    this.sky = createSky(this.shared);
    const ground = new THREE.Mesh(createTerrainGeometry(q.segments), marsMaterial('ground', this.shared));
    ground.receiveShadow = !!q.shadowSize;
    const rocks = createRocks(q.rocks, marsMaterial('rock', this.shared), !!q.shadowSize, q.rockDetail);
    this.scene.add(this.sky, ground, rocks, this.sun, this.sun.target, this.hemi);
    if (animated && q.dust) {
      this.dust = createDust(q.dust, this.shared);
      this.scene.add(this.dust);
    }

    canvas.addEventListener('webglcontextlost', this.handleLost, false);
    this.resize();
  }

  private handleLost = (e: Event) => {
    e.preventDefault();
    this.active = false;
    this.onLost?.();
  };

  setJourney(t: number) {
    if (t === this.journeyT) return;
    this.journeyT = t;
    this.dirty = true;
  }
  setHorizon(t: number) {
    if (t === this.horizonT) return;
    this.horizonT = t;
    this.dirty = true;
  }
  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  private pose(): Pose {
    if (this.horizonT > 0) return horizonPose;
    const seg = Math.min(journey.length - 2, Math.floor(this.journeyT));
    const f = ease(Math.min(1, this.journeyT - seg));
    const a = journey[seg]!;
    const b = journey[seg + 1]!;
    const lerp3 = (p: number[], q: number[]) =>
      p.map((v, i) => v + (q[i]! - v) * f) as [number, number, number];
    return { pos: lerp3(a.pos, b.pos), look: lerp3(a.look, b.look), fov: a.fov + (b.fov - a.fov) * f };
  }

  private updateCamera() {
    const p = this.pose();
    const [x, hy, z] = p.pos;
    // Portrait screens need a wider lens to keep the horizon composition.
    const portrait = this.camera.aspect < 1 ? 1 + (1 - this.camera.aspect) * 0.55 : 1;
    this.camera.fov = p.fov * portrait;
    this.camera.updateProjectionMatrix();
    tmpA.set(x + this.pointerSmooth.x * 0.35, heightAt(x, z) + hy + this.pointerSmooth.y * 0.12, z);
    tmpB.set(
      p.look[0] + this.pointerSmooth.x * 6,
      heightAt(p.look[0], p.look[2]) + p.look[1] + this.pointerSmooth.y * 3,
      p.look[2],
    );
    this.camera.position.copy(tmpA);
    this.camera.lookAt(tmpB);
    this.sky.position.copy(this.camera.position);
  }

  private updateSun() {
    // Sun low in the west-south-west; it climbs a little through the journey and sets on the horizon.
    const dusk = ease(this.horizonT);
    const elev = this.horizonT > 0 ? THREE.MathUtils.lerp(5.5, -0.6, dusk) : 6 + this.journeyT * 1.2;
    const az = this.horizonT > 0 ? -68 : -24 + this.journeyT * 3;
    const e = THREE.MathUtils.degToRad(elev);
    const a = THREE.MathUtils.degToRad(az);
    const dir = this.shared.uSunDir.value
      .set(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))
      .normalize();
    this.shared.uDusk.value = dusk * 0.92;
    this.sun.intensity = THREE.MathUtils.lerp(3.1, 0.55, dusk) * THREE.MathUtils.smoothstep(elev, -1.5, 2.5);
    this.sun.color.setRGB(1, THREE.MathUtils.lerp(0.86, 0.72, dusk), THREE.MathUtils.lerp(0.75, 0.62, dusk));
    this.hemi.intensity = THREE.MathUtils.lerp(0.85, 0.28, dusk);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.05, 0.95, dusk);
    // Shadow frustum follows the camera.
    const c = this.camera.position;
    this.sun.target.position.set(c.x, c.y, c.z - 40);
    this.sun.position.copy(this.sun.target.position).addScaledVector(dir, 300);
    if (this.renderer.shadowMap.enabled && this.lastShadowPos.distanceToSquared(c) > 0.25) {
      this.renderer.shadowMap.needsUpdate = true;
      this.lastShadowPos.copy(c);
    }
    if (this.dirty) this.renderer.shadowMap.needsUpdate = this.renderer.shadowMap.enabled;
  }

  /** Called from the shared GSAP ticker. Renders only when visible and something changed. */
  tick(time: number, deltaMs: number) {
    if (!this.active) return;
    if (!this.animated && !this.dirty) return; // reduced motion: still frames only
    if (this.animated) {
      this.pointerSmooth.lerp(this.pointer, 1 - Math.exp(-deltaMs / 400));
      this.shared.uTime.value = time;
    } else this.pointerSmooth.set(0, 0);
    this.updateCamera();
    this.updateSun();
    if (this.dust) {
      (this.dust.material as THREE.ShaderMaterial).uniforms.uCam!.value.copy(this.camera.position);
      (this.dust.material as THREE.ShaderMaterial).uniforms.uPixel!.value = this.dpr;
    }
    this.renderer.render(this.scene, this.camera);
    this.dirty = false;
    if (++this.frames === 2) this.onFirstFrame?.();
    this.adapt(deltaMs);
  }

  /** Lower the pixel ratio when frames stay slow; never raise it back mid-session to avoid oscillation. */
  private adapt(deltaMs: number) {
    if (!this.animated || this.frames < 30) return;
    this.slowFrames = deltaMs > 24 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 45 && this.dpr > 0.75) {
      this.dpr = Math.max(0.75, this.dpr - 0.25);
      this.renderer.setPixelRatio(this.dpr);
      this.resize();
      this.slowFrames = 0;
    }
  }

  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((x) => x.dispose());
    });
    this.renderer.dispose();
  }
}
