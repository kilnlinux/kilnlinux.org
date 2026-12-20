import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { detectQuality } from '../scenes/mars/quality';
import type { MarsScene } from '../scenes/mars/MarsScene';
import { magnetic, reducedMotion } from './shared';

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
  root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(s),
];

let scene: MarsScene | null = null;
let ctx: gsap.Context | null = null;
const state = { journey: 0, horizon: 0 };

/** One render loop for everything: GSAP's ticker drives ScrollTrigger, tweens and the WebGL frame. */
function renderLoop(time: number, deltaMs: number) {
  if (!scene) return;
  scene.setJourney(state.journey);
  scene.setHorizon(state.horizon);
  scene.tick(time, deltaMs);
}

async function startScene() {
  const canvas = $<HTMLCanvasElement>('[data-mars]');
  const status = $('[data-env-status]');
  const q = detectQuality();
  if (!canvas || !q) return;
  if (status) status.textContent = 'Environment · Loading terrain';
  try {
    const { MarsScene } = await import('../scenes/mars/MarsScene');
    scene = new MarsScene(canvas, q, !reducedMotion());
  } catch (err) {
    console.warn('[kiln] WebGL scene unavailable, keeping the photograph.', err);
    if (status) status.textContent = 'Environment · Photograph, NASA/JPL-Caltech/MSSS';
    return;
  }
  scene.onFirstFrame = () => {
    document.documentElement.classList.add('webgl-ready');
    if (status) status.textContent = `Environment · Real-time, ${q.tier} quality`;
  };
  scene.onLost = () => {
    document.documentElement.classList.remove('webgl-ready');
    if (status) status.textContent = 'Environment · Photograph, NASA/JPL-Caltech/MSSS';
  };
  gsap.ticker.add(renderLoop);

  // Only render while a section that shows the landscape is on screen and the tab is visible.
  const visible = new Set<Element>();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    if (scene) scene.active = visible.size > 0 && !document.hidden;
  });
  $$('[data-scene]').forEach((el) => io.observe(el));
  document.addEventListener(
    'visibilitychange',
    () => scene && (scene.active = visible.size > 0 && !document.hidden),
  );

  let raf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => scene?.resize());
  });
  if (matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => scene?.setPointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)),
      { passive: true },
    );
  }
  window.addEventListener('pagehide', () => {
    gsap.ticker.remove(renderLoop);
    scene?.dispose();
    scene = null;
  });
}

function scrollStory() {
  const stage = $('[data-stage]')!;
  const stageInner = $('[data-stage-inner]')!;
  const mm = gsap.matchMedia();

  // ---- Journey progress: hero → surface (0–1), foundation (1–2), desktop pull-back (2–3).
  ScrollTrigger.create({
    trigger: '#overview',
    start: 'top top',
    endTrigger: '#surface',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (st) => (state.journey = st.progress),
  });
  ScrollTrigger.create({
    trigger: '#foundation',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (st) => (state.journey = 1 + st.progress),
  });

  // ---- Chapter 01: hero type lifts away, foundation copy emerges through haze.
  gsap.to('[data-hero-title]', {
    yPercent: -28,
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: '#overview', start: 'top top', end: 'bottom 30%', scrub: true },
  });
  gsap.to('[data-hero-copy]', {
    y: -80,
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: '#overview', start: '20% top', end: 'bottom 40%', scrub: true },
  });
  gsap.fromTo(
    '[data-haze]',
    { opacity: 0, filter: 'blur(14px)', letterSpacing: '0.02em', y: 40 },
    {
      opacity: 1,
      filter: 'blur(0px)',
      letterSpacing: '-0.045em',
      y: 0,
      ease: 'none',
      scrollTrigger: { trigger: '#surface', start: 'top 85%', end: 'top 20%', scrub: true },
    },
  );

  // ---- Chapter 02: masked headline, then the strata split apart into an exploded view.
  $$('[data-mask]').forEach((el, i) =>
    gsap.from(el, {
      yPercent: 110,
      duration: 1,
      delay: i * 0.08,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
    }),
  );
  mm.add('(min-width: 1101px)', () => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '[data-foundation]', start: 'top top', end: '+=120%', scrub: 0.6, pin: true },
    });
    tl.fromTo(
      '[data-stratum]',
      { opacity: 0, x: (i) => (i % 2 ? 60 : -60) },
      { opacity: 1, x: 0, stagger: 0.08, duration: 0.5 },
      0,
    )
      .from('[data-label]', { opacity: 0, x: 24, stagger: 0.08, duration: 0.4 }, 0.15)
      .to('[data-stratum]', { y: (i) => (i - 2.5) * 10, stagger: 0.02, duration: 0.6 }, 0.7)
      .to('[data-label]', { y: (i) => (i - 2.5) * 10 * 0.6, stagger: 0.02, duration: 0.6 }, 0.7);
  });
  mm.add('(max-width: 1100px)', () => {
    gsap.from('[data-stratum]', {
      opacity: 0,
      y: 20,
      stagger: 0.08,
      duration: 0.7,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.strata', start: 'top 80%' },
    });
  });

  // ---- Chapter 03: the landscape shrinks into a screen; panel and windows materialise on top of it.
  mm.add({ wide: '(min-aspect-ratio: 1/1)', tall: '(max-aspect-ratio: 1/1)' }, (c) => {
    const wide = c.conditions?.wide;
    const target = wide
      ? { scale: 0.62, xPercent: 15, yPercent: -4 }
      : { scale: 0.7, xPercent: 0, yPercent: -22 };
    const screen = $('[data-screen]')!;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '[data-reveal-pin]',
        start: 'top top',
        end: '+=200%',
        scrub: 0.6,
        pin: true,
        onUpdate: (st) => (state.journey = 2 + Math.min(1, st.progress * 1.6)),
      },
    });
    tl.to(
      [stageInner, screen],
      { ...target, borderRadius: 18 / target.scale, duration: 0.45, ease: 'power2.inOut' },
      0.12,
    )
      .to(
        screen.querySelector('.screen-frame'),
        { borderColor: 'rgba(245,240,233,0.18)', borderRadius: 18 / target.scale, duration: 0.3 },
        0.3,
      )
      .fromTo('[data-panel]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.15 }, 0.5)
      .fromTo(
        '[data-win]',
        { opacity: 0, scale: 0.94, filter: 'blur(8px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', stagger: 0.1, duration: 0.2 },
        0.58,
      )
      .fromTo('[data-reveal-copy]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2 }, 0.72)
      .to({}, { duration: 0.1 });
    // After the pin releases, carry the stage up with the section so the chrome stays aligned.
    ScrollTrigger.create({
      trigger: '#desktop',
      start: 'bottom bottom',
      end: 'bottom top',
      onUpdate: (st) => gsap.set(stage, { y: -st.progress * innerHeight }),
      onLeaveBack: () => gsap.set(stage, { y: 0 }),
    });
    return () => gsap.set([stage, stageInner], { clearProps: 'all' });
  });

  // ---- Chapter 05: kinetic type slides against scroll direction.
  $$('[data-kinetic]').forEach((el) => {
    const dir = Number(el.dataset.kinetic);
    gsap.fromTo(
      el,
      { xPercent: dir > 0 ? -30 : 0 },
      {
        xPercent: dir > 0 ? 0 : -30,
        ease: 'none',
        scrollTrigger: { trigger: '#performance', start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // ---- Section headings with [data-split]: words rise in sequence.
  $$('[data-split]').forEach((el) => {
    gsap.from(el, {
      clipPath: 'inset(0 0 100% 0)',
      y: 40,
      duration: 1.1,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });
  // Lists reveal with a drawn top rule.
  $$('[data-reveal="line"]').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 24,
      duration: 0.8,
      delay: Number(el.style.getPropertyValue('--i') || 0) * 0.1,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' },
    });
  });

  // ---- Chapter 07: the stage reappears unscaled, the sun sets as you reach the end.
  ScrollTrigger.create({
    trigger: '#horizon',
    start: 'top bottom',
    end: 'bottom bottom',
    scrub: true,
    onToggle: (st) => stage.toggleAttribute('data-horizon', st.isActive || st.progress > 0),
    onUpdate: (st) => {
      state.horizon = Math.max(0.0001, st.progress);
      stage.style.setProperty('--dusk', String(st.progress));
    },
    onLeaveBack: () => (state.horizon = 0),
  });
  gsap.from('[data-horizon-title] span', {
    yPercent: 40,
    opacity: 0,
    stagger: 0.12,
    ease: 'none',
    scrollTrigger: { trigger: '#horizon', start: '30% bottom', end: '70% bottom', scrub: true },
  });

  // ---- Chapter rail.
  const num = $('[data-rail-num]');
  const name = $('[data-rail-name]');
  const bar = $('[data-rail-bar]');
  $$('[data-chapter]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (st) => {
        if (!st.isActive || !num || !name) return;
        num.textContent = sec.dataset.chapter!;
        name.textContent = sec.dataset.chapterName!;
      },
    });
  });
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (st) => bar?.style.setProperty('--p', st.progress.toFixed(3)),
  });
}

function setup() {
  ctx?.revert();
  if (reducedMotion()) {
    // No camera travel, no pinning: content in place, one still frame.
    ctx = null;
    state.journey = 0;
    state.horizon = 0;
    return;
  }
  ctx = gsap.context(scrollStory);
  magnetic();
}

export function initHome() {
  setup();
  // The scene is optional: start it after the page is interactive so it never delays content.
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: object) => void })
    .requestIdleCallback;
  (idle ? (cb: () => void) => idle(cb, { timeout: 1500 }) : (cb: () => void) => setTimeout(cb, 300))(
    () => void startScene(),
  );
  window.addEventListener('kiln:motion', () => {
    setup();
    if (scene) {
      scene.animated = !reducedMotion();
      scene.setJourney(0);
      scene.setHorizon(0);
    }
    ScrollTrigger.refresh();
  });
}
