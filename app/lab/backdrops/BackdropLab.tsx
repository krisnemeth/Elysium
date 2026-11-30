'use client';

import clsx from 'clsx';
import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import { GAMES } from '@/app/lib/games';
import { SKINS, type Skin } from '@/app/lib/table-skin';

/*
  Settings behind a character (an idea, not in the app): a location chosen per
  character, graded through the current scene so it never fights the theme.
  The grade: the art goes grey and dim, the scene's deep colour is laid over
  it as its hue (mix-blend: color), its accent glows faintly behind the
  figure, and the edges sink into the scene's ink. [data-skin] gives each
  card one scene's tokens (app/games.css), so all six show at once.
*/

const CHARACTERS = [
  { id: 'toreador', name: 'Toreador', src: '/art/vault/toreador.webp' },
  { id: 'ventrue', name: 'Ventrue', src: '/art/cover-ventrue.webp' },
  { id: 'garou', name: 'Garou', src: '/art/cover-garou.webp' },
  { id: 'brawler', name: 'Brawler', src: '/art/vault/garou-brawler.webp' },
  { id: 'hunter', name: 'Hunter', src: '/art/cover-hunter-2.webp' },
  { id: 'tablet', name: 'Researcher', src: '/art/vault/hunter-tablet.webp' },
] as const;

const SETTINGS = [
  { id: 'none', name: 'None (as now)', src: null, position: 'center' },
  { id: 'haven', name: 'Haven', src: '/art/sheet-study.webp', position: 'center 60%' },
  { id: 'rooftops', name: 'Rooftops', src: '/locations/location-53.webp', position: 'center 40%' },
  { id: 'alley', name: 'Back alley', src: '/locations/location-1.webp', position: 'center 55%' },
  { id: 'downtown', name: 'Downtown', src: '/art/city-night.webp', position: 'center 60%' },
  { id: 'harbour', name: 'Harbour', src: '/locations/location-3.webp', position: 'center 55%' },
  { id: 'estate', name: 'Estate', src: '/acts/clash.webp', position: 'center 55%' },
  { id: 'woods', name: 'The woods', src: '/art/ww-forest.webp', position: 'center 45%' },
  { id: 'safehouse', name: 'Safehouse', src: '/art/htr-den.webp', position: 'center 40%' },
] as const;

type Setting = (typeof SETTINGS)[number];
type Grade = 'graded' | 'raw';

const skinName = (skin: Skin) => {
  const s = SKINS.find((k) => k.skin === skin)!;
  return GAMES[s.game].modes[s.mode];
};

function Portrait({
  skin,
  setting,
  character,
  grade,
  tint,
  dim,
  blur,
  label,
}: {
  skin: Skin;
  setting: Setting;
  character: (typeof CHARACTERS)[number];
  grade: Grade;
  tint: number;
  dim: number;
  blur: number;
  label: string;
}) {
  const graded = grade === 'graded';
  return (
    <figure data-skin={skin} className='flex flex-col gap-1.5'>
      <div
        className='relative aspect-[3/2] overflow-hidden rounded-xl border border-bone/10 bg-(--ink)'
        style={{ '--tint': tint, '--dim': dim, '--blur': `${blur}px` } as CSSProperties}
      >
        {setting.src && (
          <>
            <Image
              src={setting.src}
              alt=''
              fill
              sizes='(max-width: 768px) 100vw, 520px'
              className='scale-110 object-cover'
              style={{
                objectPosition: setting.position,
                filter: graded ? 'grayscale(1) contrast(1.1) brightness(var(--dim)) blur(var(--blur))' : undefined,
              }}
            />
            {graded && (
              <>
                {/* The scene's colour, as the hue of the grey art. */}
                <div className='absolute inset-0 bg-(--accent-deep) mix-blend-color' style={{ opacity: 'var(--tint)' }} />
                <div className='absolute inset-0 bg-(--accent) mix-blend-soft-light' style={{ opacity: 'calc(var(--tint) * 0.15)' }} />
              </>
            )}
          </>
        )}
        {/* The edges sink into the scene's ink; the accent glows faintly behind the figure. */}
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_55%)] mix-blend-screen' />
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_40%,transparent_45%,var(--ink)_100%)]' />
        <div className='absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-(--ink) to-transparent' />
        {/* The figure from the head to about the knee, so the setting shows round it. */}
        <div className='absolute inset-x-0 top-[5%] h-[140%]'>
          <Image src={character.src} alt={character.name} fill sizes='(max-width: 768px) 100vw, 520px' className='object-contain object-top drop-shadow-[0_0_1.5rem_rgb(0_0_0/0.7)]' />
        </div>
        <figcaption className='absolute inset-x-3 bottom-2.5 text-sm text-bone'>
          <span className='block font-display text-lg leading-tight'>{character.name}</span>
        </figcaption>
      </div>
      <span className='text-xs text-bone/55'>{label}</span>
    </figure>
  );
}

const chip = (on: boolean) =>
  clsx('rounded-full border px-3 py-1.5 text-sm transition-colors', on ? 'border-bone/70 bg-bone/15 text-bone' : 'border-bone/15 text-bone/65 hover:text-bone');

export default function BackdropLab() {
  const [character, setCharacter] = useState<(typeof CHARACTERS)[number]>(CHARACTERS[0]);
  const [setting, setSetting] = useState<Setting>(SETTINGS[1]);
  const [skin, setSkin] = useState<Skin>('vampire-dark');
  const [grade, setGrade] = useState<Grade>('graded');
  const [tint, setTint] = useState(0.7);
  const [dim, setDim] = useState(0.5);
  const [blur, setBlur] = useState(1);
  const look = { grade, tint, dim, blur, character };

  return (
    <main className='min-h-svh bg-[#0b0a0c] px-4 py-6 font-sans text-bone md:px-8'>
      <h1 className='font-display text-3xl'>Backdrops lab</h1>
      <p className='mt-1 max-w-2xl text-sm text-bone/60'>
        A setting behind the character, graded through the scene: grey and dim, the scene&apos;s colour laid over it, edges sunk into its ink. Compare with &ldquo;None&rdquo; (the app now) and with the raw art.
      </p>

      <div className='sticky top-0 z-10 -mx-4 mt-4 flex flex-col gap-3 bg-[#0b0a0c]/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8'>
        <div className='flex flex-wrap gap-2'>
          {CHARACTERS.map((c) => (
            <button key={c.id} type='button' className={chip(c.id === character.id)} onClick={() => setCharacter(c)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className='flex flex-wrap gap-2'>
          {SETTINGS.map((s) => (
            <button key={s.id} type='button' className={chip(s.id === setting.id)} onClick={() => setSetting(s)}>
              {s.name}
            </button>
          ))}
        </div>
        <div className='flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-bone/70'>
          <div className='flex gap-2'>
            {(['graded', 'raw'] as const).map((g) => (
              <button key={g} type='button' className={chip(grade === g)} onClick={() => setGrade(g)}>
                {g === 'graded' ? 'Graded' : 'Raw art'}
              </button>
            ))}
          </div>
          <label className='flex items-center gap-2'>
            Colour <input type='range' min={0} max={1} step={0.05} value={tint} onChange={(e) => setTint(+e.target.value)} disabled={grade === 'raw'} /> {tint.toFixed(2)}
          </label>
          <label className='flex items-center gap-2'>
            Brightness <input type='range' min={0.2} max={1} step={0.05} value={dim} onChange={(e) => setDim(+e.target.value)} disabled={grade === 'raw'} /> {dim.toFixed(2)}
          </label>
          <label className='flex items-center gap-2'>
            Blur <input type='range' min={0} max={6} step={0.5} value={blur} onChange={(e) => setBlur(+e.target.value)} disabled={grade === 'raw'} /> {blur}px
          </label>
        </div>
      </div>

      <h2 className='mt-6 font-display text-xl'>{setting.name}, in all six scenes</h2>
      <p className='text-sm text-bone/50'>The shape of the sheet&apos;s portrait banner on a phone.</p>
      <div className='mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
        {SKINS.map((k) => (
          <Portrait key={k.skin} skin={k.skin} setting={setting} label={skinName(k.skin)} {...look} />
        ))}
      </div>

      <div className='mt-10 flex flex-wrap items-baseline gap-3'>
        <h2 className='font-display text-xl'>Every setting, in one scene</h2>
        <div className='flex flex-wrap gap-2'>
          {SKINS.map((k) => (
            <button key={k.skin} type='button' className={chip(k.skin === skin)} onClick={() => setSkin(k.skin)}>
              {skinName(k.skin)}
            </button>
          ))}
        </div>
      </div>
      <div className='mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
        {SETTINGS.map((s) => (
          <Portrait key={s.id} skin={skin} setting={s} label={s.name} {...look} />
        ))}
      </div>
    </main>
  );
}
