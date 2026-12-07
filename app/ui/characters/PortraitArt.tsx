import Image from 'next/image';
import type { Backdrop } from '@/app/lib/backdrops';
import { isCutout } from '@/app/lib/backdrops';
import SettingBackdrop from './SettingBackdrop';

/*
  A character's picture as the sheet's hero draws it, shared with the roster
  cards: a cut-out figure stands in its setting (drawn smaller, head to knee,
  so the setting shows round it) or, with none, below a little headroom; an
  upload or Dark Pack art fills the frame. Fills its positioned parent; the
  caller adds the fade.
*/
const FIGURE = {
  // The sheet: a banner on phones (the figure's foot fades under the name), a column beside the name from md up, where the figure stands on the card's bottom edge so the picture never ends inside the card.
  banner: { setting: 'top-[8%] h-[125%] md:top-[3%] md:bottom-0 md:h-auto', place: 'object-top md:object-bottom', cutout: 'top-10 bottom-0 md:top-0' },
  card: { setting: 'top-[7%] h-[122%]', place: 'object-top', cutout: 'top-4 bottom-0' },
};

export default function PortraitArt({
  src,
  unoptimized,
  name,
  backdrop,
  layout,
  sizes,
  preload = false,
  imageClassName = '',
}: {
  src: string;
  unoptimized?: boolean;
  name: string;
  backdrop: Backdrop | null;
  layout: keyof typeof FIGURE;
  sizes: string;
  preload?: boolean;
  imageClassName?: string;
}) {
  const figure = FIGURE[layout];
  const image = (className: string) => (
    <Image src={src} unoptimized={unoptimized} alt={`Portrait of ${name}.`} fill sizes={sizes} preload={preload} className={`${className} ${imageClassName}`} />
  );

  if (backdrop)
    return (
      <>
        <SettingBackdrop backdrop={backdrop} sizes={sizes} />
        <div className={`absolute inset-x-0 ${figure.setting}`}>{image(`object-contain ${figure.place} drop-shadow-[0_0_1.5rem_rgb(0_0_0/0.7)]`)}</div>
      </>
    );
  if (isCutout(src)) return <div className={`absolute inset-x-0 ${figure.cutout}`}>{image('object-cover object-top')}</div>;
  return image('object-cover object-top');
}
