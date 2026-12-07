'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { MdClose } from 'react-icons/md';
import { DARK_PACK_PORTRAITS, PORTRAIT_LIBRARY, type LibraryPortrait } from '@/app/lib/portrait-library';
import { PORTRAIT_MAX_BYTES, PORTRAIT_SIZE } from '@/app/lib/portraits';
import { isCutout } from '@/app/lib/backdrops';
import ImageCropper, { type CropRect } from './ImageCropper';

// Anything bigger is almost certainly not a photo we can decode comfortably.
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/*
  Draws the chosen part of the image, scaled down to PORTRAIT_SIZE, and
  re-encodes it. Re-encoding also drops EXIF data such as GPS location.
*/
async function prepare(bitmap: ImageBitmap, rect: CropRect): Promise<Blob> {
  const scale = Math.min(1, PORTRAIT_SIZE.width / rect.sw);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(rect.sw * scale));
  canvas.height = Math.max(1, Math.round(rect.sh * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, canvas.width, canvas.height);
  // WebP where the browser can encode it (Safari can't), JPEG otherwise.
  for (const quality of [0.86, 0.75, 0.6]) {
    let blob = await encode(canvas, 'image/webp', quality);
    if (blob?.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg', quality);
    if (blob && blob.size <= PORTRAIT_MAX_BYTES) return blob;
  }
  throw new Error('too large');
}

function LibrarySection({ title, note, portraits, onPick }: { title: string; note?: string; portraits: LibraryPortrait[]; onPick: (src: string) => void }) {
  return (
    <section aria-label={title} className='mt-5'>
      <h3 className='text-[0.65rem] tracking-[0.25em] text-bone/50 uppercase'>{title}</h3>
      {note && <p className='mt-1 text-sm text-bone/60'>{note}</p>}
      <ul className='mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5'>
        {portraits.map((p) => (
          <li key={p.src}>
            <button
              type='button'
              onClick={() => onPick(p.src)}
              className='group relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-bone/5 ring-1 ring-bone/10 transition hover:ring-2 hover:ring-accent focus-visible:outline-2 focus-visible:outline-accent'
            >
              <Image src={p.src} alt={p.label} fill sizes='9rem' className='object-cover object-top transition-transform duration-500 group-hover:scale-105' />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The built-in portraits: Elysium's own figures (for any game), then the official Dark Pack art, with a filter by description.
function LibraryDialog({ onPick, onClose }: { onPick: (src: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const [tab, setTab] = useState<'elysium' | 'dark-pack'>('elysium');
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (list: LibraryPortrait[]) => list.filter((p) => words.every((w) => p.label.toLowerCase().includes(w)));
  const lists = { elysium: match(PORTRAIT_LIBRARY), 'dark-pack': match(DARK_PACK_PORTRAITS) };
  const tabs = [
    { id: 'elysium' as const, name: 'Elysium' },
    { id: 'dark-pack' as const, name: 'Dark Pack' },
  ];
  const shown = lists[tab];
  return (
    <dialog
      ref={dialog}
      aria-label='Choose a portrait'
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
      className='m-auto max-h-[88svh] w-[min(46rem,94vw)] overflow-y-auto rounded-2xl border border-bone/15 bg-ink p-5 pt-0 text-bone shadow-[0_2rem_6rem_rgb(0_0_0/0.8)] backdrop:bg-black/60 backdrop:backdrop-blur-md'
    >
      <div className='sticky top-0 z-10 -mx-5 bg-ink px-5 pt-5 pb-3'>
        <div className='flex items-baseline justify-between gap-3'>
          <h2 className='font-display text-2xl'>Choose a portrait</h2>
          <button type='button' aria-label='Close' onClick={onClose} className='grid size-9 place-items-center rounded-full text-bone/70 hover:bg-bone/[0.06] hover:text-bone'>
            <MdClose aria-hidden className='size-5' />
          </button>
        </div>
        <div className='mt-3 flex flex-wrap items-center gap-1.5'>
          <div role='tablist' aria-label='Portraits' className='flex gap-1.5'>
            {tabs.map((t) => (
              <button
                key={t.id}
                type='button'
                role='tab'
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors ${tab === t.id ? 'border-bone/60 bg-bone/10 text-bone' : 'border-bone/15 text-bone/60 hover:text-bone'}`}
              >
                {t.name} <span className='text-bone/40'>{lists[t.id].length}</span>
              </button>
            ))}
          </div>
          <input
            type='search'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Filter: coat, tattoo, red…'
            aria-label='Filter portraits by description'
            className='min-w-0 grow basis-40 rounded-full border border-bone/15 bg-transparent px-3 py-1.5 text-base text-bone outline-hidden focus:border-bone/50 sm:text-sm'
          />
        </div>
      </div>
      {shown.length === 0 ? (
        <p className='mt-6 text-sm text-bone/60'>Nothing matches “{query.trim()}”.</p>
      ) : tab === 'dark-pack' ? (
        <LibrarySection title='Dark Pack' note='Official World of Darkness art, for an authentic look. Pick one, then frame it.' portraits={shown} onPick={onPick} />
      ) : (
        <LibrarySection title='Elysium' note='Elysium’s own figures, for any character in any game. They can stand in a setting on the sheet.' portraits={shown} onPick={onPick} />
      )}
    </dialog>
  );
}

/*
  Where a portrait comes from: an upload or the built-in library, framed in
  the cropper, then handed back ready to save (resized, EXIF stripped).
  Render `elements` once somewhere in the component.
*/
export function usePortraitSource({
  onReady,
  onError,
  onCutout,
}: {
  onReady: (blob: Blob) => void;
  onError: (message: string) => void;
  // A cut-out figure from the library is used as it is (no frame, no upload), so it can stand in a setting.
  onCutout?: (src: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [library, setLibrary] = useState(false);
  const [cropping, setCropping] = useState<{ bitmap: ImageBitmap; url: string; revoke: boolean } | null>(null);

  // If the component goes away with the cropper open, free its image too.
  const open = useRef(cropping);
  useEffect(() => {
    open.current = cropping;
  }, [cropping]);
  useEffect(
    () => () => {
      const c = open.current;
      if (!c) return;
      if (c.revoke) URL.revokeObjectURL(c.url);
      c.bitmap.close();
    },
    [],
  );

  const chooseFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return onError('That file isn’t an image.');
    if (file.size > MAX_INPUT_BYTES) return onError('That image is too large to use (30 MB at most).');
    try {
      const bitmap = await createImageBitmap(file);
      setCropping({ bitmap, url: URL.createObjectURL(file), revoke: true });
    } catch {
      onError('Couldn’t read that image. Try a JPEG or PNG.');
    }
  };

  const chooseLibrary = async (src: string) => {
    setLibrary(false);
    if (onCutout && isCutout(src)) return onCutout(src);
    try {
      const blob = await (await fetch(src)).blob();
      setCropping({ bitmap: await createImageBitmap(blob), url: src, revoke: false });
    } catch {
      onError('Couldn’t load that portrait. Try another.');
    }
  };

  const close = () => {
    if (cropping) {
      if (cropping.revoke) URL.revokeObjectURL(cropping.url);
      cropping.bitmap.close();
    }
    setCropping(null);
  };

  const confirm = async (rect: CropRect) => {
    if (!cropping) return;
    try {
      const blob = await prepare(cropping.bitmap, rect);
      close();
      onReady(blob);
    } catch {
      close();
      onError('Couldn’t prepare that image. Try another one.');
    }
  };

  const elements = (
    <>
      <input
        ref={input}
        type='file'
        accept='image/*'
        className='sr-only'
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void chooseFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {library && <LibraryDialog onPick={(src) => void chooseLibrary(src)} onClose={() => setLibrary(false)} />}
      {cropping && <ImageCropper url={cropping.url} width={cropping.bitmap.width} height={cropping.bitmap.height} onCancel={close} onConfirm={(r) => void confirm(r)} />}
    </>
  );

  return { openFile: () => input.current?.click(), openLibrary: () => setLibrary(true), chooseFile, elements };
}
