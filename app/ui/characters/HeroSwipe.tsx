'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createContext, use, useEffect, useRef, type ReactNode } from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { useSwipe } from '@/app/lib/use-swipe';
import { iconButtonGlass } from '@/app/ui/kit/styles';

export type Siblings = { prev?: string; next?: string; index: number; count: number };

// The space between the card and its neighbours on the track (and the phone page's side margin, so a neighbour waits just off screen).
const GAP = 16;
// A sideways trackpad swipe this far (in wheel pixels) moves one character.
const WHEEL_STEP = 140;
const WHEEL_SETTLE_MS = 160;
const SLIDE_MS = 340;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
// Past the first or last character the card gives a little, then springs back.
const EDGE_RESISTANCE = 0.25;

const Step = createContext<(by: 1 | -1) => boolean>(() => false);

/*
  The sheet's hero card, on a track with the previous and next characters'
  cards (`ghosts`: their picture, name and summary, drawn like the hero)
  waiting just off either side. Moving through the owner's characters in the
  Coterie/Pack/Cell's order slides it: a finger or a two-finger trackpad
  swipe drags the track and the neighbour comes in with it; let go past the
  threshold and it slides the rest of the way and opens that character,
  otherwise it springs back. The arrow keys (outside fields) and the pager at
  the card's foot slide it the same way. The page is replaced, not pushed,
  so Back returns to the list rather than through every character passed.
  With reduced motion it switches without sliding.
*/
export default function HeroSwipe({
  siblings,
  ghosts,
  className,
  children,
}: {
  siblings?: Siblings;
  ghosts?: { prev?: ReactNode; next?: ReactNode };
  className: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const { prev, next } = siblings ?? {};
  const on = !!siblings && siblings.count > 1;
  // While a slide is on its way, further input waits.
  const busy = useRef(false);

  useEffect(() => {
    if (prev) router.prefetch(prev);
    if (next) router.prefetch(next);
  }, [router, prev, next]);

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move = (x: number, ms = 0) => {
    const el = track.current;
    if (!el) return;
    el.dataset.moving = '';
    el.style.transition = ms ? `transform ${ms}ms ${EASE}` : 'none';
    el.style.transform = `translate3d(${x}px, 0, 0)`;
  };
  // Back to rest; the neighbours hide again once it's there.
  const settle = () => {
    const el = track.current;
    if (!el || busy.current) return;
    move(0, SLIDE_MS);
    const done = () => {
      if (el.style.transform === 'translate3d(0px, 0px, 0px)') {
        delete el.dataset.moving;
        el.style.transition = '';
        el.style.transform = '';
      }
    };
    el.addEventListener('transitionend', done, { once: true });
  };
  // Follow a drag, giving way only a little where there's no one to come in.
  const follow = (dx: number) => {
    if (busy.current || still()) return;
    move((dx < 0 ? next : prev) ? dx : dx * EDGE_RESISTANCE);
  };
  // Slide one character over (+1 next, -1 previous), then open them.
  const step = (by: 1 | -1) => {
    const href = by === 1 ? next : prev;
    const el = track.current;
    if (!href || busy.current) return false;
    busy.current = true;
    const go = () => router.replace(href, { scroll: false });
    if (!el || still()) {
      go();
      return true;
    }
    move(-by * (el.offsetWidth + GAP), SLIDE_MS);
    // The neighbour now sits where the hero was; the new page takes its place as it arrives.
    let gone = false;
    const leave = () => {
      if (gone) return;
      gone = true;
      go();
    };
    el.addEventListener('transitionend', leave, { once: true });
    setTimeout(leave, SLIDE_MS + 80);
    return true;
  };
  // Handlers read the latest closures through refs.
  const live = useRef({ step, follow, settle });
  useEffect(() => {
    live.current = { step, follow, settle };
  });

  const swipe = useSwipe((by) => step(by), on, { onDrag: follow, onCancel: settle });

  // Trackpads: a sideways two-finger swipe drags the track; taking it (preventDefault) also stops the browser reading it as Back/Forward.
  useEffect(() => {
    const el = track.current;
    if (!el || !on) return;
    let sum = 0;
    let spent = false;
    let quiet: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey) return;
      if ((e.target as Element).closest('[data-own-swipe]')) return;
      e.preventDefault();
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        if (!spent) live.current.settle();
        sum = 0;
        spent = false;
      }, WHEEL_SETTLE_MS);
      if (spent) return;
      sum += e.deltaX;
      if (Math.abs(sum) >= WHEEL_STEP && live.current.step(sum > 0 ? 1 : -1)) spent = true;
      else live.current.follow(-sum);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      clearTimeout(quiet);
    };
  }, [on]);

  // The arrow keys, unless a field, a dot slider or a menu has them.
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable], [role=slider], [role=menu], [role=dialog], [role=tablist]')) return;
      if (live.current.step(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on]);

  const neighbour = (side: 'prev' | 'next', node: ReactNode) =>
    node && (
      <div
        aria-hidden
        inert
        className='invisible absolute inset-y-0 w-full group-data-moving/track:visible'
        style={side === 'next' ? { left: `calc(100% + ${GAP}px)` } : { right: `calc(100% + ${GAP}px)` }}
      >
        {node}
      </div>
    );

  return (
    // The clip reaches the phone screen's edges (the page's 1rem margin), so a neighbour comes in from the edge, not out of thin air.
    <div className='overflow-x-clip max-md:-mx-4 max-md:px-4'>
      <div ref={track} className='group/track relative'>
        {on && neighbour('prev', ghosts?.prev)}
        <header className={clsx(className, on && 'max-md:[touch-action:pan-y_pinch-zoom]')} {...swipe}>
          <Step value={step}>{children}</Step>
        </header>
        {on && neighbour('next', ghosts?.next)}
      </div>
    </div>
  );
}

/*
  Where this character sits in the list, at the foot of the hero, clear of
  the picture. Phones: dots under the buttons (past nine, a count), as the
  swipe is the way to move. Larger screens: previous and next buttons with
  the count between them, beside the actions; they slide the card too.
*/
export function HeroPager({ siblings }: { siblings?: Siblings }) {
  const step = use(Step);
  if (!siblings || siblings.count < 2) return null;
  const { prev, next, index, count } = siblings;
  const button = (href: string | undefined, by: 1 | -1, label: string, icon: ReactNode) =>
    href ? (
      <Link
        href={href}
        replace
        scroll={false}
        aria-label={label}
        title={`${label} (${by === 1 ? '→' : '←'})`}
        className={iconButtonGlass}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          step(by);
        }}
      >
        {icon}
      </Link>
    ) : (
      <span aria-hidden className={`${iconButtonGlass} pointer-events-none opacity-30`}>
        {icon}
      </span>
    );

  return (
    <>
      <div aria-hidden className='flex h-1.5 items-center justify-center gap-1.5 md:hidden'>
        {count > 9 ? (
          <span className='text-xs leading-none text-bone/60 tabular-nums'>
            {index + 1} / {count}
          </span>
        ) : (
          Array.from({ length: count }, (_, i) => <span key={i} className={clsx('size-1.5 rounded-full', i === index ? 'bg-bone/90' : 'bg-bone/30')} />)
        )}
      </div>
      <nav aria-label='Other characters' className='flex shrink-0 items-center gap-2 max-md:hidden'>
        {button(prev, -1, 'Previous character', <MdChevronLeft aria-hidden className='size-5' />)}
        <span className='min-w-12 text-center text-sm text-bone/60 tabular-nums'>
          {index + 1} / {count}
        </span>
        {button(next, 1, 'Next character', <MdChevronRight aria-hidden className='size-5' />)}
      </nav>
    </>
  );
}
