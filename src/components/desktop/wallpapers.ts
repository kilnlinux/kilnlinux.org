import pano from '../../assets/mars/gale-wallpaper.jpg';
import bolivar from '../../assets/mars/bolivar.jpg';
import type { getImage as GetImage } from 'astro:assets';
import type { Wallpaper } from './Desktop';

/** Desktop wallpapers: two NASA panoramas and one original gradient. Resolved at build time. */
export async function wallpapers(getImage: typeof GetImage): Promise<Wallpaper[]> {
  const [a, b] = await Promise.all([
    getImage({ src: pano, width: 2400, format: 'webp', quality: 72 }),
    getImage({ src: bolivar, width: 2400, format: 'webp', quality: 72 }),
  ]);
  return [
    { name: 'Gale Crater', src: a.src },
    { name: 'Bolívar', src: b.src },
    {
      name: 'Ember (original)',
      css: 'radial-gradient(120% 80% at 70% 110%, #e76b36 0%, #8f3824 30%, #211b18 65%, #090807 100%)',
    },
  ];
}
