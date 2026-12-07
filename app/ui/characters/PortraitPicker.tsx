'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type DragEvent } from 'react';
import { MdAddPhotoAlternate, MdDeleteOutline, MdImage, MdLandscape, MdPhotoLibrary } from 'react-icons/md';
import clsx from 'clsx';
import type { Game } from '@/app/lib/games';
import { choosePortrait, removePortrait, setPortrait } from '@/app/lib/actions/characters';
import { isUploadedPortrait } from '@/app/lib/portraits';
import { buttonGhost, iconButtonGlass } from '@/app/ui/kit/styles';
import { usePortraitSource } from './portrait-source';
import MenuButton, { type MenuItem } from '@/app/ui/kit/MenuButton';

export default function PortraitPicker({
  id,
  ensureId,
  game,
  name,
  src: initialSrc,
  variant = 'panel',
  setting,
  held = false,
}: {
  // Null for a character that hasn't been saved yet: `ensureId` saves it first.
  id: string | null;
  ensureId?: () => Promise<string | null>;
  game: Game;
  name: string;
  src: string;
  // `panel` shows its own thumbnail; `overlay` sits on a portrait the page already shows.
  variant?: 'panel' | 'overlay';
  // The sheet's banner: a Setting item for its menu (cut-outs only), and whether the setting chooser is open.
  setting?: { label: string; onOpen: () => void };
  held?: boolean;
}) {
  const router = useRouter();
  const [src, setSrc] = useState(initialSrc);
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);
  const [pending, startTransition] = useTransition();
  const custom = isUploadedPortrait(src);

  const save = (blob: Blob) => {
    setMessage('Uploading…');
    startTransition(async () => {
      const target = id ?? (await ensureId?.()) ?? null;
      if (!target) return setMessage('Couldn’t save the character yet. Try again in a moment.');
      const form = new FormData();
      form.append('portrait', blob, 'portrait');
      const result = await setPortrait(target, game, form);
      if (!result.ok) return setMessage(result.error);
      setSrc(result.src);
      setMessage('Portrait updated.');
      router.refresh();
    });
  };
  const pickFigure = (figure: string) => {
    setMessage('Saving…');
    startTransition(async () => {
      const target = id ?? (await ensureId?.()) ?? null;
      if (!target) return setMessage('Couldn’t save the character yet. Try again in a moment.');
      const result = await choosePortrait(target, game, figure);
      if (!result.ok) return setMessage(result.error);
      setSrc(result.src);
      setMessage('Portrait updated.');
      router.refresh();
    });
  };
  const source = usePortraitSource({ onReady: save, onError: setMessage, onCutout: pickFigure });

  const remove = () =>
    startTransition(async () => {
      setMessage('Removing…');
      if (!id) return;
      const result = await removePortrait(id, game);
      if (!result.ok) return setMessage(result.error);
      setSrc(result.src);
      setMessage('Portrait removed.');
      router.refresh();
    });

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void source.chooseFile(e.dataTransfer.files[0]);
  };

  const fileInput = source.elements;

  const buttons = (
    <div className='flex flex-wrap items-center gap-2'>
      <button type='button' onClick={source.openFile} disabled={pending} className={`${buttonGhost} bg-ink/70 px-4 py-1.5 text-xs backdrop-blur-md`}>
        <MdAddPhotoAlternate aria-hidden className='size-4' />
        {custom ? 'Upload another' : 'Upload'}
      </button>
      <button type='button' onClick={source.openLibrary} disabled={pending} className={`${buttonGhost} bg-ink/70 px-4 py-1.5 text-xs backdrop-blur-md`}>
        <MdPhotoLibrary aria-hidden className='size-4' /> Choose from library
      </button>
      {custom && (
        <button type='button' onClick={remove} disabled={pending} className={`${buttonGhost} bg-ink/70 px-4 py-1.5 text-xs backdrop-blur-md`}>
          <MdDeleteOutline aria-hidden className='size-4' /> Remove
        </button>
      )}
    </div>
  );

  const status = (
    <p role='status' className='min-h-4 text-xs text-bone/60'>
      {message}
    </p>
  );

  if (variant === 'overlay') {
    return (
      <div
        className={clsx('group absolute inset-0 transition-colors', dragging && 'bg-accent/20 ring-2 ring-accent ring-inset')}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {fileInput}
        {message && <div className='absolute inset-x-4 bottom-3 max-md:bottom-22'>{status}</div>}
        <PortraitMenu
          held={held || !!message || dragging}
          pending={pending}
          items={[
            { label: custom ? 'Upload another' : 'Upload', icon: <MdAddPhotoAlternate aria-hidden className='size-4' />, onSelect: source.openFile },
            { label: 'Choose from library', icon: <MdPhotoLibrary aria-hidden className='size-4' />, onSelect: source.openLibrary },
            ...(setting ? [{ label: setting.label, icon: <MdLandscape aria-hidden className='size-4' />, onSelect: setting.onOpen }] : []),
            ...(custom ? [{ label: 'Remove', icon: <MdDeleteOutline aria-hidden className='size-4' />, onSelect: remove }] : []),
          ]}
        />
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'flex items-center gap-5 rounded-2xl border border-dashed p-4 transition-colors',
        dragging ? 'border-accent bg-accent/10' : 'border-bone/15',
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <div className={clsx('relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl bg-bone/5', pending && 'animate-pulse')}>
        <Image src={src} alt={`Portrait of ${name || 'this character'}.`} fill sizes='5rem' unoptimized={isUploadedPortrait(src)} className='object-cover object-top' />
      </div>
      <div className='flex min-w-0 flex-col gap-2'>
        <h3 className='font-display text-lg leading-tight'>Portrait</h3>
        <p className='text-xs leading-relaxed text-bone/50'>
          Upload an image<span className='pointer-coarse:hidden'> (or drop one here)</span> or choose one from the library, then frame it.
        </p>
        {fileInput}
        {buttons}
        {status}
      </div>
    </div>
  );
}

/*
  The banner's portrait controls, folded into one small button in its top
  right corner (the back button mirrors it on the left on phones). With a
  mouse it shows on hover or focus (and stays while something is in hand);
  on touch it's always there.
*/
function PortraitMenu({ items, pending, held }: { items: MenuItem[]; pending: boolean; held: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <MenuButton
      label='Portrait options'
      icon={<MdImage aria-hidden className='size-4' />}
      items={items}
      disabled={pending}
      onOpenChange={setOpen}
      buttonClassName={iconButtonGlass}
      className={clsx('absolute! top-3 right-3 z-20 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100', !open && !held && 'pointer-fine:opacity-0')}
    />
  );
}
