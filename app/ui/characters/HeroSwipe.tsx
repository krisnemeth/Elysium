'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { useSwipe } from '@/app/lib/use-swipe';
import { iconButtonGlass } from '@/app/ui/kit/styles';

export type Siblings = { prev?: string; next?: string; index: number; count: number };

// A sideways trackpad swipe this far (in wheel pixels) moves one character; the swipe's momentum is then ignored until it stops.
const WHEEL_STEP = 120;
const WHEEL_SETTLE_MS = 300;

/*
  The sheet's hero card, which moves through the owner's characters in the
  Coterie/Pack/Cell's order: a sideways swipe on it (a finger on phones, two
  fingers on a trackpad), the arrow keys anywhere on the page outside a
  field, or the pager (HeroPager) at its foot. It switches straight away,
  with no slide, as the section stepper does. The page is replaced, not
  pushed, so Back still returns to the list rather than through every
  character passed.
*/
export default function HeroSwipe({ siblings, className, children }: { siblings?: Siblings; className: string; children: ReactNode }) {
  const router = useRouter();
  const header = useRef<HTMLElement>(null);
  const { prev, next } = siblings ?? {};
  const on = !!siblings && siblings.count > 1;

  // A ref, so the listeners below always see the current neighbours without re-subscribing.
  const go = useRef((by: 1 | -1): boolean => false);
  useEffect(() => {
    go.current = (by) => {
      const href = by === 1 ? next : prev;
      if (!href) return false;
      router.replace(href);
      return true;
    };
    if (prev) router.prefetch(prev);
    if (next) router.prefetch(next);
  }, [router, prev, next]);

  const swipe = useSwipe((by) => go.current(by), on);

  // Trackpads: a sideways two-finger swipe over the card. Taking it (preventDefault) also stops the browser reading it as Back/Forward.
  useEffect(() => {
    const el = header.current;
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
        sum = 0;
        spent = false;
      }, WHEEL_SETTLE_MS);
      if (spent) return;
      sum += e.deltaX;
      if (Math.abs(sum) >= WHEEL_STEP) {
        spent = true;
        go.current(sum > 0 ? 1 : -1);
      }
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
      if (go.current(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on]);

  return (
    <header ref={header} className={clsx(className, on && 'max-md:[touch-action:pan-y_pinch-zoom]')} {...swipe}>
      {children}
    </header>
  );
}

/*
  Where this character sits in the list, at the foot of the hero, clear of
  the picture. Phones: dots under the buttons (past nine, a count), as the
  swipe is the way to move. Larger screens: previous and next buttons with
  the count between them, beside the actions.
*/
export function HeroPager({ siblings }: { siblings?: Siblings }) {
  if (!siblings || siblings.count < 2) return null;
  const { prev, next, index, count } = siblings;
  const step = (href: string | undefined, label: string, icon: ReactNode) =>
    href ? (
      <Link href={href} replace aria-label={label} title={`${label} (${label.startsWith('Prev') ? '←' : '→'})`} className={iconButtonGlass}>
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
        {step(prev, 'Previous character', <MdChevronLeft aria-hidden className='size-5' />)}
        <span className='min-w-12 text-center text-sm text-bone/60 tabular-nums'>
          {index + 1} / {count}
        </span>
        {step(next, 'Next character', <MdChevronRight aria-hidden className='size-5' />)}
      </nav>
    </>
  );
}
