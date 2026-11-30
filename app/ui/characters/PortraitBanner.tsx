'use client';

import clsx from 'clsx';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { MdCheck, MdClose } from 'react-icons/md';
import type { Game } from '@/app/lib/games';
import { BACKDROPS, backdropOf, isCutout } from '@/app/lib/backdrops';
import { setBackdrop } from '@/app/lib/actions/characters';
import PortraitPicker from './PortraitPicker';
import SettingBackdrop from './SettingBackdrop';

/*
  The sheet's portrait: on phones a 3:2 banner, beside the name from md up.
  A cut-out figure can stand in a setting (app/lib/backdrops.ts); then it's
  drawn smaller, head to knee, so the setting shows round it. The owner
  picks the setting here, "None" included; it shows at once and saves in
  the background.
*/
export default function PortraitBanner({
  id,
  game,
  name,
  src,
  unoptimized,
  backdrop: saved,
  editable,
}: {
  id: string;
  game: Game;
  name: string;
  src: string;
  unoptimized?: boolean;
  backdrop: string | null;
  editable: boolean;
}) {
  const router = useRouter();
  const [key, setKey] = useState(saved);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [, startTransition] = useTransition();
  const cutout = isCutout(src);
  const backdrop = cutout ? backdropOf(key) : null;

  const choose = (next: string | null) => {
    const before = key;
    setKey(next);
    setError('');
    startTransition(async () => {
      const result = await setBackdrop(id, game, next);
      if (!result.ok) {
        setKey(before);
        setError(result.error);
        return;
      }
      router.refresh();
    });
  };

  const setting = editable && cutout ? { label: backdrop ? `Setting: ${backdrop.name}` : 'Setting', onOpen: () => setOpen(true) } : undefined;

  return (
    // Phones: the portrait runs on under the name and fades out (a mask, not a band of colour), so the figure and its setting never stop at a hard edge.
    <div className='relative min-h-56 flex-1 overflow-hidden max-md:-mb-20 md:min-h-96'>
      <div className='absolute inset-0 max-md:mask-[linear-gradient(to_bottom,black_50%,transparent_96%)]'>
      {backdrop && <SettingBackdrop backdrop={backdrop} sizes='(max-width: 768px) 100vw, 18rem' />}
      {backdrop ? (
        <div className='absolute inset-x-0 top-[8%] h-[125%] md:top-[3%] md:h-[115%]'>
          <Image src={src} unoptimized={unoptimized} alt={`Portrait of ${name}.`} fill sizes='(max-width: 768px) 100vw, 18rem' className='object-contain object-top drop-shadow-[0_0_1.5rem_rgb(0_0_0/0.7)]' preload />
        </div>
      ) : cutout ? (
        // A cut-out has room above its head; a photo fills the frame.
        <div className='absolute inset-x-0 top-10 bottom-0 md:top-0'>
          <Image src={src} unoptimized={unoptimized} alt={`Portrait of ${name}.`} fill sizes='(max-width: 768px) 100vw, 18rem' className='object-cover object-top' preload />
        </div>
      ) : (
        <Image src={src} unoptimized={unoptimized} alt={`Portrait of ${name}.`} fill sizes='(max-width: 768px) 100vw, 18rem' className='object-cover object-top' preload />
      )}
      <div className='absolute inset-0 max-md:hidden md:bg-linear-to-r md:from-transparent md:to-ink/30' />
      </div>
      {editable && <PortraitPicker variant='overlay' id={id} game={game} name={name} src={src} setting={setting} held={open} />}

      {open && editable && cutout && (
        <div role='group' aria-label='Setting' className='absolute inset-x-0 bottom-0 z-30 bg-linear-to-t from-ink/95 via-ink/80 to-transparent px-3 pt-8 pb-3 max-md:bottom-20'>
          <div className='mb-2 flex items-center justify-between'>
            <span className='text-[0.65rem] tracking-[0.25em] text-bone/60 uppercase'>Setting</span>
            <button type='button' aria-label='Close settings' onClick={() => setOpen(false)} className='tap grid size-7 place-items-center rounded-full text-bone/70 hover:bg-bone/[0.08] hover:text-bone'>
              <MdClose aria-hidden className='size-4' />
            </button>
          </div>
          <div className='flex snap-x gap-2 overflow-x-auto [scrollbar-width:none]'>
            {[null, ...BACKDROPS.map((b) => b.key)].map((k) => {
              const b = backdropOf(k);
              const on = k === (backdrop?.key ?? null);
              return (
                <button
                  key={k ?? 'none'}
                  type='button'
                  aria-pressed={on}
                  onClick={() => choose(k)}
                  className={clsx(
                    'relative h-14 w-20 shrink-0 snap-start overflow-hidden rounded-lg border text-left transition-colors',
                    on ? 'border-bone/80' : 'border-bone/15 hover:border-bone/45',
                  )}
                >
                  {b ? <SettingBackdrop backdrop={b} sizes='5rem' /> : <span className='absolute inset-0 bg-ink' />}
                  <span className='absolute inset-x-1.5 bottom-1 text-[0.65rem] leading-tight text-bone/90'>{b ? b.name : 'None'}</span>
                  {on && <MdCheck aria-hidden className='absolute top-1 right-1 size-3.5 text-bone' />}
                </button>
              );
            })}
          </div>
          {error && (
            <p role='status' className='mt-2 text-xs text-accent'>
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
