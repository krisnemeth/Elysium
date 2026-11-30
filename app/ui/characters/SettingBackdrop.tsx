import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Backdrop } from '@/app/lib/backdrops';

/*
  A setting graded through the current theme, so it never fights the page:
  the art goes grey and dim (`dim` per picture, app/lib/backdrops.ts), the
  theme's deep colour becomes its hue, a little of its accent lifts it, and
  its edges sink into the theme's ink. Fills its positioned parent; the
  figure goes on top. Tuned in /lab/backdrops.
*/
export default function SettingBackdrop({ backdrop, sizes }: { backdrop: Backdrop; sizes: string }) {
  return (
    <div aria-hidden className='absolute inset-0 overflow-hidden bg-(--ink)' style={{ '--dim': backdrop.dim } as CSSProperties}>
      <Image
        src={backdrop.src}
        alt=''
        fill
        sizes={sizes}
        className='scale-110 object-cover [filter:grayscale(1)_contrast(1.1)_brightness(var(--dim))_blur(1px)]'
        style={{ objectPosition: backdrop.position }}
      />
      <div className='absolute inset-0 bg-(--accent-deep) opacity-70 mix-blend-color' />
      <div className='absolute inset-0 bg-(--accent) opacity-10 mix-blend-soft-light' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_55%)] mix-blend-screen' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_40%,transparent_45%,var(--ink)_100%)]' />
    </div>
  );
}
