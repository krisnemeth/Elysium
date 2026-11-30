'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { MdArrowDownward, MdArrowOutward } from 'react-icons/md';
import {
  ClanBanuHaqim,
  ClanBrujah,
  ClanCaitiff,
  ClanGangrel,
  ClanHecata,
  ClanLasombra,
  ClanMalkavian,
  ClanMinistry,
  ClanNosferatu,
  ClanRavnos,
  ClanSalubri,
  ClanThinBlood,
  ClanToreador,
  ClanTremere,
  ClanTzimisce,
  ClanVentrue,
} from '@/app/ui/svgs/official';
import { GAMES, GAMES_ORDER, type Game } from '@/app/lib/games';
import { TRIBES, glyphUrl } from '@/app/lib/factions';
import { Fireflies, Searchlights, VeiledMoon } from '@/app/ui/game/SceneBits';
import { ART_RATIO, COVERS, MARKS, pageColor, type MarkKey, rememberCover } from './covers';
import Rail, { haptic } from './Rail';
import type { ArtBox, WeatherMix } from './Atmosphere';
import { setScene } from './scene';

// WebGL weather, in the browser only (Atmosphere.tsx).
const Atmosphere = dynamic(() => import('./Atmosphere'), { ssr: false });

/*
  The cover as a character picker. Six characters, one per theme, stand in a
  ring (covers.ts); the game logos under the navbar show the chosen one in the
  middle, larger and at full opacity, and its neighbours either side. Choosing
  a side logo turns the ring one step: every logo slides one place towards the
  middle's other side (the chosen one into the middle, a new one in at the far
  edge, the last one out), and the character goes the same way, sliding off
  and fading while the next one slides in from the chosen side with its
  theme's colours, mark and spines. Everything runs on one clock, in depth:
  the logos travel furthest, the marks a little less, the characters least,
  sinking back and blurring as they leave (landing.css).

  Every layer stays mounted (so its art is loaded before it's needed); the
  classes below decide which one shows and which way it moves. Under reduced
  motion the swap is instant.
*/

type Dir = 1 | -1;
const N = COVERS.length;

// A ring position's slot relative to the chosen one: -1 left, 0 middle,
// 1 right; further out (2, 3, -2) is off the row, hidden.
function slotOf(i: number, current: number) {
  const d = (i - current + N) % N;
  return d > N / 2 ? d - N : d;
}

const MARK_CLASS = 'block h-auto w-[calc(var(--cover)*var(--mark-w))] text-black';

function Mark({ mark }: { mark: MarkKey }) {
  const m = MARKS[mark];
  // Clan symbols: inline, with their white inner details cut out.
  if (!('src' in m)) {
    const Clan = mark === 'malkavian' ? ClanMalkavian : ClanVentrue;
    return <Clan aria-hidden className={`${MARK_CLASS} [--knockout:transparent]`} />;
  }
  return <span aria-hidden className={`${MARK_CLASS} bg-current`} style={{ aspectRatio: m.ratio, mask: `url(${m.src}) center / contain no-repeat` }} />;
}

// The spines, the same for every character: Vampire's clan symbols down the
// left, Werewolf's tribe glyphs down the right (official art; Hunter's
// creeds have no marks). The columns are as long as their lists.
const CLANS = [
  ClanBrujah,
  ClanGangrel,
  ClanMalkavian,
  ClanNosferatu,
  ClanToreador,
  ClanTremere,
  ClanVentrue,
  ClanBanuHaqim,
  ClanHecata,
  ClanLasombra,
  ClanMinistry,
  ClanRavnos,
  ClanSalubri,
  ClanTzimisce,
  ClanCaitiff,
  ClanThinBlood,
];
const SPINE = 'absolute top-1/2 flex -translate-y-1/2 flex-col items-center gap-[1.4svh]';
const SPINE_ICON = 'size-[min(1.75rem,3.6svh)] drop-shadow-[0_0_0.6rem_#000]';

function Spines() {
  return (
    <>
      <ul className={`${SPINE} left-[1.4rem]`}>
        {CLANS.map((Clan, i) => (
          <li key={i}>
            <Clan className={`${SPINE_ICON} block [--knockout:transparent]`} />
          </li>
        ))}
      </ul>
      <ul className={`${SPINE} right-[1.4rem]`}>
        {TRIBES.map((t) => (
          <li key={t} className={`${SPINE_ICON} bg-current`} style={{ mask: `url(${glyphUrl(t)}) center / contain no-repeat` }} />
        ))}
      </ul>
    </>
  );
}

// Weather only in the browser, only with motion allowed, and only drawn
// while the cover is on screen.
function useWeather(section: React.RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAllowed(!mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [section]);
  return { allowed, running: onScreen };
}

// The tagline in each game's own face, crossfading with the picker.
const TAGLINE = 'A character vault for the World of Darkness';
const TAG_FONT: Record<Game, string> = {
  vampire: 'font-[family-name:var(--lc-display)]',
  werewolf: 'font-[family-name:var(--font-cinzel)] text-[0.8em] tracking-wide',
  hunter: 'font-[family-name:var(--font-special-elite)] text-[0.82em]',
};

function Tagline({ game, to, className }: { game: Game; to: Game | null; className: string }) {
  return (
    // One cell for the three faces, on a shared baseline (their sizes differ).
    <p className={clsx('grid items-baseline text-bone drop-shadow-[0_1px_8px_#000]', className)}>
      {GAMES_ORDER.map((g) => (
        <span
          key={g}
          aria-hidden={g === game ? undefined : true}
          className={clsx(
            'transition-opacity [grid-area:1/1] [transition-duration:var(--pick-dur)]',
            TAG_FONT[g],
            // While dragging to another game, the two faces blend with the finger.
            to && to !== game ? (g === game ? 'lc-fade-from' : g === to ? 'lc-fade-to' : 'opacity-0') : g === game ? 'opacity-100' : 'opacity-0',
          )}
        >
          {TAGLINE}
        </span>
      ))}
    </p>
  );
}

// What moves in a scene besides its weather (SceneBits.tsx, shared with the
// app's scenes): the forest's moon behind cloud and its fireflies, the
// searchlights over Masquerade's city. Fades with the scene; .ambience
// stops it under reduced motion.
function SceneExtras({ id, fade }: { id: string; fade: string }) {
  const bits =
    id === 'forest' ? (
      <>
        <VeiledMoon className='top-[13%] right-[16%] size-[clamp(4.5rem,9vw,8rem)]' />
        <Fireflies count={16} />
      </>
    ) : id === 'masquerade' ? (
      // Brighter here: the cover's colour wash sits over the scene.
      <Searchlights className='brightness-[1.8]' />
    ) : null;
  if (!bits) return null;
  return <div className={clsx('ambience absolute inset-0 transition-opacity [transition-duration:var(--pick-dur)]', fade)}>{bits}</div>;
}

export default function CoverPicker({ initial }: { initial: number }) {
  const [current, setCurrent] = useState(initial);
  // The cover sliding out, which way everything moves (1 is rightwards), and
  // whether anything has been picked yet (the first character doesn't slide in).
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<Dir>(1);
  const [moved, setMoved] = useState(false);
  const cover = COVERS[current];
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const box = useRef<ArtBox | null>(null);
  const weather = useWeather(section);

  // The chosen scene's light, for the whole page: the calls to action here
  // and in the navbar (data-lc-cover, landing.css) and the next section's
  // glow and rim (GamesSection).
  // The sections below follow it too: their colours, type and weather
  // (Screens.tsx, SceneWeather.tsx).
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--lc-scene-glow', cover.glow);
    root.style.setProperty('--lc-scene-tint', cover.tint);
    // The page's colour (globals.css): the phone's status bar and toolbar take it.
    root.style.setProperty('--page-bg', pageColor(cover.tint));
    root.dataset.lcCover = '';
    root.dataset.lcScene = cover.id;
    root.dataset.lcGame = cover.game;
    rememberCover(cover.id);
    setScene(current);
  }, [cover, current]);
  useEffect(
    () => () => {
      const root = document.documentElement;
      root.style.removeProperty('--lc-scene-glow');
      root.style.removeProperty('--lc-scene-tint');
      root.style.removeProperty('--page-bg');
      delete root.dataset.lcCover;
      delete root.dataset.lcScene;
      delete root.dataset.lcGame;
      setScene(-1);
    },
    [],
  );

  // "Learn more" glides down to the next section (an ordinary jump without JS
  // or with reduced motion).
  function learnMore(e: React.MouseEvent<HTMLAnchorElement>) {
    const next = document.getElementById('games');
    if (!next) return;
    e.preventDefault();
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    next.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    history.replaceState(null, '', '#games');
  }

  // Where the character stands in the stage, for weather pinned to the art.
  useEffect(() => {
    const s = stage.current;
    const a = art.current;
    if (!s || !a) return;
    const measure = () => {
      const sr = s.getBoundingClientRect();
      const ar = a.getBoundingClientRect();
      box.current = { left: ar.left - sr.left, top: ar.top - sr.top, w: ar.width };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(s);
    return () => ro.disconnect();
  }, []);

  // Touch: a sideways drag across the stage turns the ring, as choosing the
  // logo on that side would (dragging left brings in the one on the right).
  // The layers follow the finger (.lc-drag-*, landing.css; the progress is
  // written straight onto the stage, so a move doesn't re-render); letting
  // go past a third of the way, or with a flick, finishes the turn, else it
  // springs back. Vertical moves are left to the page (touch-action: pan-y).
  // Under reduced motion the layers stay put and a long enough swipe turns.
  const gesture = useRef<{ id: number; x: number; y: number; on: boolean; p: number; lx: number; lt: number; v: number; slop: number } | null>(null);
  const [drag, setDrag] = useState<{ to: number } | null>(null);
  const dragTo = useRef<number | null>(null);
  // The weather's blend, read by its canvases every frame (Atmosphere.tsx).
  const mix = useRef<WeatherMix>({ to: null, a: 0 });
  const settling = useRef(false);
  const dragged = useRef(false);
  // The last turn came from a drag: it has already moved, so it doesn't play the turn's animation.
  const [glided, setGlided] = useState(false);

  // One place moves everything with the drag: the layers and logos through
  // the stage's variables (each logo gets its own distance from the middle,
  // --ld, as CSS has no abs() everywhere), the weather through `mix`.
  function dragVars(p: number, sign: number) {
    const el = stage.current;
    if (!el) return;
    el.style.setProperty('--drag-p', String(p));
    el.style.setProperty('--drag-a', String(Math.abs(p)));
    el.style.setProperty('--drag-s', String(sign));
    mix.current.a = Math.abs(p);
    for (const logo of el.querySelectorAll<HTMLElement>('.lc-pick-logo')) {
      logo.style.setProperty('--ld', String(Math.abs(Number(logo.dataset.slot) + p)));
    }
  }
  function dragReset() {
    const el = stage.current;
    if (!el) return;
    for (const v of ['--drag-p', '--drag-a', '--drag-s']) el.style.removeProperty(v);
    for (const logo of el.querySelectorAll<HTMLElement>('.lc-pick-logo')) logo.style.removeProperty('--ld');
    mix.current = { to: null, a: 0 };
  }

  function dragStart(e: React.PointerEvent) {
    dragged.current = false;
    if (e.pointerType === 'mouse' || settling.current) return;
    // A finger rolls a little on a tap: from a logo or the rail it takes twice as far to become a swipe.
    const slop = e.target instanceof Element && e.target.closest('button, a') ? 16 : 8;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, p: 0, lx: e.clientX, lt: e.timeStamp, v: 0, slop };
  }

  function dragMove(e: React.PointerEvent) {
    const g = gesture.current;
    const el = stage.current;
    if (!g || !el || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dx) < g.slop && Math.abs(dy) < g.slop) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        gesture.current = null;
        return;
      }
      g.on = true;
      dragged.current = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add('lc-dragging');
    }
    const dt = e.timeStamp - g.lt;
    if (dt > 0) g.v = 0.6 * ((e.clientX - g.lx) / dt) + 0.4 * g.v;
    g.lx = e.clientX;
    g.lt = e.timeStamp;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // A full turn is a drag of a little under half the stage.
    const p = Math.max(-1, Math.min(1, dx / (el.clientWidth * 0.45)));
    g.p = p;
    if (p === 0) return;
    const to = (current + (p < 0 ? 1 : -1) + N) % N;
    if (dragTo.current !== to) {
      dragTo.current = to;
      mix.current.to = to;
      setDrag({ to });
    }
    dragVars(p, p < 0 ? -1 : 1);
  }

  function dragEnd(e: React.PointerEvent, cancelled = false) {
    const g = gesture.current;
    const el = stage.current;
    if (!g || !el || e.pointerId !== g.id) return;
    gesture.current = null;
    if (!g.on) return;
    el.classList.remove('lc-dragging');
    const dx = e.clientX - g.x;
    const to = dragTo.current;
    if (to === null) {
      // Reduced motion: nothing followed the finger; a long enough swipe turns.
      if (!cancelled && Math.abs(dx) >= 40) pick((current + (dx < 0 ? 1 : -1) + N) % N);
      return;
    }
    const sign = g.p < 0 ? -1 : 1;
    const flick = Math.abs(g.v) > 0.35 && Math.sign(g.v) === sign && Math.abs(g.p) > 0.05;
    const commit = !cancelled && (Math.abs(g.p) > 0.33 || flick);
    if (commit) haptic();
    // Glide the rest of the way (or back) frame by frame, everything still
    // on the one value, then hand over to the ring's own state.
    settling.current = true;
    const from = g.p;
    const end = commit ? sign : 0;
    const dur = 420 * Math.max(0.35, Math.abs(end - from));
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      dragVars(from + (end - from) * eased, sign);
      if (t < 1) return void requestAnimationFrame(frame);
      el.classList.add('lc-glided');
      flushSync(() => {
        setDrag(null);
        if (commit) pick(to, true);
      });
      dragTo.current = null;
      dragReset();
      // Transitions back on once the new state has been drawn.
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('lc-glided')));
      settling.current = false;
    };
    requestAnimationFrame(frame);
  }

  function pick(next: number, glide = false) {
    const slot = slotOf(next, current);
    if (slot === 0 || (settling.current && !glide)) return;
    setPrev(current);
    // The chosen logo moves towards the middle, so the row (and the
    // character with it) moves away from the side that was clicked.
    setDir(slot > 0 ? -1 : 1);
    setCurrent(next);
    setMoved(true);
    setGlided(glide);
    // A drag ticks as the finger lifts (iPhones only answer during a touch).
    if (!glide) haptic();
  }

  const step = (by: 1 | -1) => pick((current + by + N) % N);

  // Trackpads: a sideways two-finger swipe over the stage turns the ring
  // too, once per gesture (the gesture ends when the wheel events stop).
  // Sideways wheel events are kept from the page, and landing.css turns off
  // the browser's swipe-to-go-back here (overscroll-behavior-x).
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let sum = 0;
    let fired = false;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      clearTimeout(idle);
      idle = setTimeout(() => {
        sum = 0;
        fired = false;
      }, 220);
      if (fired) return;
      sum += e.deltaX;
      if (Math.abs(sum) < 60) return;
      fired = true;
      stepRef.current(sum > 0 ? 1 : -1);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      clearTimeout(idle);
    };
  }, []);


  // The picker: the logo row (the chosen game in the middle), and under it
  // the rail for the six characters (Rail.tsx).
  const pickerUi = (
    <div className='lc-picker pointer-events-auto flex w-full flex-col items-center'>
      <div role='group' aria-label='Choose a game' className='relative h-(--logos-h) w-full max-w-3xl [--logo-gap:clamp(7.5rem,24vw,13rem)]'>
        {COVERS.map((c, i) => {
          const { Logo, title } = GAMES[c.game];
          const slot = slotOf(i, current);
          const shown = Math.abs(slot) <= 1;
          return (
            <button
              key={c.id}
              type='button'
              data-slot={slot}
              onClick={() => pick(i)}
              tabIndex={shown ? undefined : -1}
              aria-hidden={shown ? undefined : true}
              aria-pressed={slot === 0}
              aria-label={slot === 0 ? title : `Show ${title}`}
              // Place, size and fade come from the slot (and a drag), in landing.css.
              style={{ '--s': slot, '--d': Math.abs(slot) } as React.CSSProperties}
              className={clsx(
                'lc-pick-logo absolute top-1/2 left-1/2 rounded-md p-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone',
                slot === 0 ? 'cursor-default' : !shown && 'pointer-events-none',
              )}
            >
              <Logo aria-hidden className='h-11 w-auto max-w-40 text-bone drop-shadow-[0_0_0.8rem_#000] md:h-14 md:max-w-52' />
            </button>
          );
        })}
      </div>
      <Rail current={current} moved={moved} pick={pick} step={step} />
    </div>
  );

  // Which way a cover's layers move right now.
  // While dragging, the current cover and the one coming in follow the finger.
  const layer = (i: number) => {
    if (drag && i === current) return 'lc-drag-from';
    if (drag && i === drag.to) return 'lc-drag-to';
    if (i === current) return moved && !glided ? 'lc-pick-in' : undefined;
    return i === prev && !glided ? 'lc-pick-out' : 'lc-pick-off';
  };
  // The same for what only fades (the colour wash, the scene's extras).
  const fade = (i: number) => (drag && i === current ? 'lc-fade-from' : drag && i === drag.to ? 'lc-fade-to' : i === current ? 'opacity-100' : 'opacity-0');

  return (
    <section
      ref={section}
      aria-labelledby='lc-title'
      style={{ '--art-ratio': ART_RATIO, '--accent': cover.glow, '--pick-dir': dir } as React.CSSProperties}
      className={clsx(
        // On touch screens the page's colour fills what the browser's bars leave (plans/ios-safari-edges.md).
        'lc-snap relative isolate h-[200svh] overflow-x-clip [@media(hover:none)]:bg-(--page-bg)',
        // The character starts 18px under the navbar.
        '[--art-top:5.5rem]',
        '[--cover:min(100vw,calc((100svh-var(--art-top))/var(--art-ratio)),48rem)] [--logos-h:3.75rem] md:[--logos-h:4.5rem]',
      )}
    >
      {/* The stage: every layer held for the first screen of scrolling while
          the next section (GamesSection) takes over; each layer's part in
          the hand-over is its lc-ho-* class (landing.css). */}
      <div
        ref={stage}
        onPointerDown={dragStart}
        onPointerMove={dragMove}
        onPointerUp={(e) => dragEnd(e)}
        onPointerCancel={(e) => dragEnd(e, true)}
        // A drag that started on a button or link isn't a tap on it.
        onClickCapture={(e) => {
          if (!dragged.current) return;
          dragged.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        className='lc-cover-stage sticky top-0 grid h-lvh touch-pan-y overflow-hidden'
      >
        {/* Phones: the scene's top edge fades into the status bar's colour, so there's no seam under it. */}
        <div aria-hidden className='pointer-events-none absolute inset-x-0 top-0 -z-[5] hidden h-24 bg-linear-to-b from-(--page-bg) to-transparent [@media(hover:none)]:block' />
        {/* Backdrops: each theme's scene, sliding with the picker a little
            (oversized so its edges never show), washed in the theme's colour */}
        <div className='lc-ho-back -z-10 grid [grid-area:1/1]'>
          {COVERS.map((c, i) => (
            <div key={c.id} className='lc-pick-scene relative overflow-hidden [grid-area:1/1]'>
              <div className={clsx('absolute -inset-[6%]', layer(i))}>
                <Image
                  src={c.scene.src}
                  alt=''
                  fill
                  sizes='112vw'
                  loading='eager'
                  style={{ objectPosition: c.scene.position }}
                  className={clsx('object-cover brightness-[.55] saturate-[.75]', c.scene.flip && '-scale-x-100')}
                />
              </div>
              <div
                style={{ '--tint': c.tint } as React.CSSProperties}
                className={clsx(
                  'lc-grain absolute inset-0 transition-opacity [transition-duration:var(--pick-dur)]',
                  'bg-[radial-gradient(ellipse_at_50%_40%,color-mix(in_oklab,var(--tint)_40%,transparent),color-mix(in_oklab,var(--tint)_22%,rgb(10_8_9/.55))_45%,var(--lc-ink)_92%)]',
                  fade(i),
                )}
              />
              <SceneExtras id={c.id} fade={fade(i)} />
            </div>
          ))}
        </div>

        {/* Weather behind the character */}
        {weather.allowed && (
          <div aria-hidden className='lc-ho-fx pointer-events-none relative z-[5] [grid-area:1/1]'>
            <Atmosphere current={current} layer='back' running={weather.running} box={box} mix={mix} />
          </div>
        )}

        {/* Marks, behind the character */}
        <div className='lc-ho-mark pointer-events-none z-0 grid [grid-area:1/1]'>
          {COVERS.map((c, i) => {
            const mark = MARKS[c.mark];
            return (
              <div
                key={c.id}
                style={{ '--head-x': c.headX, '--mark-w': mark.width, '--mark-lift': c.head - mark.focus } as React.CSSProperties}
                className='lc-pick-mark flex translate-x-[calc(var(--cover)*var(--head-x))] justify-center self-start pt-[calc(var(--art-top)+var(--cover)*var(--mark-lift))] [grid-area:1/1]'
              >
                <div className={layer(i)}>
                  <Mark mark={c.mark} />
                </div>
              </div>
            );
          })}
        </div>

        {/* The characters */}
        <div className='pointer-events-none z-10 flex justify-center [grid-area:1/1]'>
          {/* The bottom fade is on each image, not this box: a mask clips to its
              box, so a character sliding past the box's sides would be cut off
              in a hard vertical edge. */}
          <div ref={art} className='lc-ho-char relative mt-(--art-top) grid w-(--cover) self-start'>
            {COVERS.map((c, i) => (
              <div key={c.id} className={clsx('self-start [grid-area:1/1]', layer(i))}>
                <Image
                  src={c.src}
                  width={c.width}
                  height={c.height}
                  alt={i === current ? c.alt : ''}
                  preload={i === initial}
                  loading={i === initial ? undefined : 'eager'}
                  sizes='(max-width: 768px) 100vw, 48rem'
                  className='h-auto w-full [mask-image:linear-gradient(to_bottom,black_85%,transparent)]'
                />
              </div>
            ))}
          </div>
        </div>

        {/* Weather in front of the character */}
        {weather.allowed && (
          <div aria-hidden className='lc-ho-fx pointer-events-none relative z-[15] [grid-area:1/1]'>
            <Atmosphere current={current} layer='front' running={weather.running} box={box} mix={mix} />
          </div>
        )}

        {/* Spines */}
        <div aria-hidden className='lc-ho-spines pointer-events-none relative z-20 hidden text-bone/50 [grid-area:1/1] md:block'>
          <Spines />
          <span className='absolute bottom-0 left-[2.375rem] h-[12svh] w-px bg-current' />
          <span className='absolute right-[2.375rem] bottom-0 h-[12svh] w-px bg-current' />
        </div>

        {/* The sides of the stage turn the ring too, on devices that hover:
            the cursor and the logo on that side say which way. Hidden from
            assistive tech; the logos are the controls. */}
        <button type='button' aria-hidden tabIndex={-1} onClick={() => step(-1)} className='lc-half lc-half-prev absolute inset-y-0 left-0 z-[25] hidden w-[28%] [@media(hover:hover)]:block' />
        <button type='button' aria-hidden tabIndex={-1} onClick={() => step(1)} className='lc-half lc-half-next absolute inset-y-0 right-0 z-[25] hidden w-[28%] [@media(hover:hover)]:block' />

        {/* Cover text, at the foot: the picker, the tagline and the buttons */}
        <div className='pointer-events-none relative z-30 flex flex-col items-center px-5 [grid-area:1/1]'>
          <div className='lc-ho-foot absolute inset-x-0 bottom-0 -z-10 h-[58svh] bg-linear-to-t from-[#0a0809] from-10% via-[#0a0809]/60 to-transparent [@media(hover:none)]:from-(--page-bg) [@media(hover:none)]:via-[color-mix(in_srgb,var(--page-bg)_60%,transparent)]' />
          {/* No visible title: the navbar carries the wordmark and the character gets the room. */}
          <h1 id='lc-title' className='sr-only'>
            Elysium, a character vault for the World of Darkness
          </h1>

          <p aria-live='polite' className='sr-only'>
            {cover.name}, {GAMES[cover.game].title}
          </p>

          <div className='lc-ho-foot pointer-events-auto mt-auto mb-[calc(4svh+100lvh-100svh)] flex w-full max-w-3xl flex-col items-center gap-4 text-center'>
            {pickerUi}
            <Tagline game={cover.game} to={drag ? COVERS[drag.to].game : null} className='justify-items-center text-xl text-balance md:text-2xl' />
            <div className='flex flex-wrap items-center justify-center gap-3'>
              <Link href='/vault/new' className='lc-btn lc-btn-cover lc-btn-ghost lc-btn-glow'>
                Create a character
                <MdArrowOutward aria-hidden />
              </Link>
              <a href='#games' onClick={learnMore} className='lc-btn lc-btn-cover lc-btn-ghost'>
                Learn more
                <MdArrowDownward aria-hidden />
              </a>
            </div>
          </div>

        </div>
      </div>
      {/* Over the whole cover, so Safari's edge check (app/globals.css) finds this
          and not the sticky stage, and doesn't paint a bar of its own. */}
      <div aria-hidden className='pointer-events-none absolute inset-0 z-10' />
    </section>
  );
}
