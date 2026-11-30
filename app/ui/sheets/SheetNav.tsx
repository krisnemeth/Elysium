'use client';

import { createContext, use, useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import { flushSync } from 'react-dom';
import { MdChevronLeft, MdChevronRight, MdExpandMore } from 'react-icons/md';
import { haptic } from '@/app/lib/haptics';
import { iconButtonGlass } from '@/app/ui/kit/styles';

// phoneOnly: a section that only exists on phones (elsewhere its content sits in the page's header).
type Section = { id: string; label: string; phoneOnly?: boolean };

const PHONE = '(max-width: 47.99rem)';

// Something small to pin at the end of the tabs on phones, from the page around them (the editor's save status).
export const TabsEnd = createContext<ReactNode>(null);

// Touches that start on these keep their own sideways gestures (dot ratings, fields, scrolling strips).
const stepButton = `${iconButtonGlass} size-10! shrink-0 disabled:pointer-events-none disabled:opacity-30`;

/*
  Phones: each section fills the screen under the stuck stepper, down to just
  above the browser's toolbar (the small viewport), so switching never changes
  the page's height and nothing jumps. The stepper sticks at the top bar's
  foot (max(0.5rem, safe area) + 3.75rem) and is 4.125rem tall with its
  padding (a 50px bar: 40px buttons, 4px padding, its border); then the
  0.5rem gap and a 1rem margin at the foot.
*/
const SECTION_MIN_HEIGHT = 'calc(100svh - max(0.5rem, env(safe-area-inset-top)) - 9.375rem)';

const OWN_GESTURES = '[role=slider], input, textarea, select, [data-own-swipe]';

/*
  A sheet's sections with sticky tabs. From tablets up it's one long page: the
  tabs jump to a section and highlight the one in view. On phones only the
  chosen section shows (plans/mobile.md): a stepper (previous, the section's
  name, next; the name opens a grid of them all) switches between them, and so
  does a sideways swipe. The sections are the children, each an element with
  data-section='<id>'; they can be server-rendered.
*/
// tabsOnPhones: the tabs only exist on phones (pages short enough to need no jump links elsewhere).
export default function SheetSections({ sections, children, tabsOnPhones = false }: { sections: Section[]; children: ReactNode; tabsOnPhones?: boolean }) {
  const [phone, setPhone] = useState(false);
  // From tablets up, phone-only sections aren't there to highlight.
  const firstShared = sections.find((s) => !s.phoneOnly)?.id;
  const [chosen, setActive] = useState(sections[0]?.id ?? '');
  const active = !phone && sections.find((s) => s.id === chosen)?.phoneOnly && firstShared ? firstShared : chosen;
  const strip = useRef<HTMLUListElement>(null);
  const end = use(TabsEnd);
  const body = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  // Phones: whether the tabs are stuck under the top bar, so content scrolling beneath gets a band of the page's colour behind them.
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    if (!phone) return;
    const check = () => {
      const bar = nav.current;
      if (bar) setStuck(bar.getBoundingClientRect().top <= (parseFloat(getComputedStyle(bar).top) || 0) + 0.5);
    };
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, [phone]);
  const [grid, setGrid] = useState(false);
  const stepper = useRef<HTMLDivElement>(null);

  // The grid closes on a tap elsewhere or Escape.
  useEffect(() => {
    if (!grid) return;
    const away = (e: PointerEvent) => {
      if (!stepper.current?.contains(e.target as Node)) setGrid(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGrid(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [grid]);

  useEffect(() => {
    const mq = matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Long page: follow the section in view.
  useEffect(() => {
    if (phone) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive((a) => visible[0].target.getAttribute('data-section') ?? a);
        }
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    body.current?.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [phone, sections]);

  // Keep the active tab in view in the strip: sideways only, so the page itself never moves (the tabs may be below the fold, under the hero).
  useEffect(() => {
    const row = strip.current?.parentElement;
    const tab = strip.current?.querySelector('[aria-current]');
    if (!row || !tab) return;
    const t = tab.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    row.scrollBy({ left: t.left - r.left - (r.width - t.width) / 2, behavior: 'smooth' });
  }, [active]);

  const show = (id: string) => {
    setActive(id);
    // Once the tabs are stuck, the new section starts right under them: the page scrolls to where the stuck tabs meet the sections.
    const bar = nav.current;
    const list = body.current;
    const frame = list?.parentElement;
    if (!bar || !list || !frame) return;
    const gap = parseFloat(getComputedStyle(frame.parentElement!).rowGap) || 0;
    const top = list.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(bar).top) || 0) - bar.offsetHeight - gap;
    if (scrollY > top) scrollTo({ top, behavior: 'instant' });
  };

  const index = sections.findIndex((s) => s.id === active);
  /*
    Phones: the section slides. A swipe drags it with the finger (resisting at
    the first and last); let go past a fifth of the width, or with a flick,
    and it slides out while the next one slides in and settles; otherwise it
    springs back. The arrows and the grid use the same slide.
  */
  const sliding = useRef(false);
  const settle = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const slide = (by: number, from = 0) => {
    const next = sections[index + by];
    const el = body.current;
    if (!next || !el || sliding.current) return;
    if (!phone || matchMedia('(prefers-reduced-motion: reduce)').matches) return show(next.id);
    sliding.current = true;
    const dir = Math.sign(by);
    const w = el.offsetWidth;
    const out = el.animate(
      [
        { transform: `translateX(${from}px)`, opacity: 1 },
        { transform: `translateX(${-dir * w * 0.7}px)`, opacity: 0 },
      ],
      { duration: 150, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
    );
    out.onfinish = () => {
      flushSync(() => show(next.id));
      out.cancel();
      const enter = el.animate(
        [
          { transform: `translateX(${dir * w * 0.45}px)`, opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 },
        ],
        { duration: 380, easing: settle },
      );
      enter.onfinish = enter.oncancel = () => {
        sliding.current = false;
      };
    };
  };
  const step = (by: number) => slide(by);

  const drag = useRef<{ x: number; y: number; axis: 'x' | 'y' | null; dx: number; lastX: number; lastT: number; v: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    const t = e.target as Element;
    const touch = e.touches[0];
    drag.current =
      phone && !sliding.current && e.touches.length === 1 && !t.closest(OWN_GESTURES)
        ? { x: touch.clientX, y: touch.clientY, axis: null, dx: 0, lastX: touch.clientX, lastT: e.timeStamp, v: 0 }
        : null;
  };
  const onTouchMove = (e: TouchEvent) => {
    const d = drag.current;
    const el = body.current;
    if (!d || !el) return;
    const touch = e.touches[0];
    const dx = touch.clientX - d.x;
    const dy = touch.clientY - d.y;
    if (!d.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      d.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      if (d.axis === 'y') {
        drag.current = null;
        return;
      }
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.v = (touch.clientX - d.lastX) / dt;
    d.lastX = touch.clientX;
    d.lastT = e.timeStamp;
    d.dx = sections[index + (dx < 0 ? 1 : -1)] ? dx : dx * 0.3;
    el.style.transform = `translateX(${d.dx}px)`;
  };
  const onTouchEnd = () => {
    const d = drag.current;
    const el = body.current;
    drag.current = null;
    if (!d || d.axis !== 'x' || !el) return;
    el.style.transform = '';
    const by = d.dx < 0 ? 1 : -1;
    const flick = Math.abs(d.v) > 0.35 && Math.abs(d.dx) > 24 && Math.sign(d.v) === Math.sign(d.dx);
    if (sections[index + by] && (Math.abs(d.dx) > el.offsetWidth * 0.2 || flick)) {
      haptic('select');
      slide(by, d.dx);
    } else {
      el.animate([{ transform: `translateX(${d.dx}px)` }, { transform: 'translateX(0)' }], { duration: 320, easing: settle });
    }
  };

  return (
    <>
      <nav
        ref={nav}
        aria-label='Sheet sections'
        data-stuck={stuck || undefined}
        className={`before:pointer-events-none before:absolute before:inset-x-0 before:-top-16 before:-bottom-3 before:-z-10 before:bg-linear-to-b before:from-(--page-bg) before:from-75% before:to-transparent before:opacity-0 before:transition-opacity before:duration-300 data-stuck:before:opacity-100 md:before:hidden sticky top-[calc(max(0.5rem,env(safe-area-inset-top))+3.75rem)] z-30 -mx-4 flex items-center gap-2 px-4 py-2 md:top-4 ${tabsOnPhones ? 'md:hidden' : ''}`} data-own-swipe>
        {/* Phones: the stepper, and the grid of every section under it. */}
        <div ref={stepper} className='relative min-w-0 grow md:hidden'>
          <div className='flex items-center gap-1 rounded-2xl border border-bone/15 bg-ink/80 p-1 shadow-[0_1rem_2rem_-1rem_rgb(0_0_0/0.8)] backdrop-blur-xl'>
            <button type='button' aria-label='Previous section' disabled={index <= 0} onClick={() => step(-1)} className={stepButton}>
              <MdChevronLeft aria-hidden className='size-5' />
            </button>
            <button
              type='button'
              aria-expanded={grid}
              aria-haspopup='true'
              onClick={() => setGrid((g) => !g)}
              className='flex h-10 min-w-0 grow items-center justify-center gap-2 rounded-xl px-3 text-sm text-bone transition-colors hover:bg-bone/[0.06] focus-visible:outline-2 focus-visible:outline-accent'
            >
              <span className='truncate font-semibold'>{sections[index]?.label}</span>
              <span className='shrink-0 text-xs text-bone/45 tabular-nums'>
                {index + 1}/{sections.length}
              </span>
              <MdExpandMore aria-hidden className={`size-4 shrink-0 text-bone/60 transition-transform duration-300 ${grid ? 'rotate-180' : ''}`} />
            </button>
            <button type='button' aria-label='Next section' disabled={index >= sections.length - 1} onClick={() => step(1)} className={stepButton}>
              <MdChevronRight aria-hidden className='size-5' />
            </button>
          </div>
          {grid && (
            <ul className='absolute inset-x-0 top-full mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-bone/10 bg-ink p-1.5 shadow-[0_1rem_2.5rem_rgb(0_0_0/0.6)]'>
              {sections.map(({ id, label }) => (
                <li key={id}>
                  <button
                    type='button'
                    aria-current={active === id ? 'page' : undefined}
                    onClick={() => {
                      setGrid(false);
                      slide(sections.findIndex((x) => x.id === id) - index);
                    }}
                    className={`flex h-11 w-full items-center justify-center rounded-lg border px-1.5 text-center text-xs leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                      active === id ? 'border-accent/60 bg-accent text-on-accent' : 'border-bone/10 text-bone/75 hover:border-bone/30 hover:text-bone'
                    }`}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* Tablets and up: the strip of tabs, jumping down the long page. */}
        <div className='min-w-0 overflow-x-auto rounded-xl [scrollbar-width:none] max-md:hidden'>
        <ul ref={strip} className='flex w-max gap-1 rounded-xl border border-bone/10 bg-ink/75 p-1 shadow-[0_1rem_2rem_-1rem_rgb(0_0_0/0.8)] backdrop-blur-xl'>
          {sections.map(({ id, label, phoneOnly }) => (
            <li key={id} className={phoneOnly ? 'md:hidden' : undefined}>
              <a
                href={`#${id}`}
                onClick={(e) => {
                  if (!phone) return;
                  e.preventDefault();
                  show(id);
                }}
                aria-current={active === id ? (phone ? 'page' : 'location') : undefined}
                className={`block rounded-lg px-4 py-1.5 text-xs whitespace-nowrap transition-[background-color,color,box-shadow] duration-500 ease-(--ease-out-expo) focus-visible:outline-2 focus-visible:outline-accent ${
                  active === id ? 'bg-accent text-on-accent shadow-[0_0_1rem_-0.25rem_var(--accent)]' : 'text-bone/60 hover:bg-bone/[0.06] hover:text-bone'
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        </div>
        {end && <div className='shrink-0 md:hidden'>{end}</div>}
      </nav>
      {/* Phones: only the active section. */}
      <style>{`@media ${PHONE} { [data-sheet-sections] [data-section]:not([data-section='${chosen}']) { display: none; } [data-sheet-sections] [data-section] { min-height: ${SECTION_MIN_HEIGHT}; } }`}</style>
      {/* Phones: clipped sideways at the screen's edges, so a section sliding out never widens the page; vertical panning stays the browser's, sideways is ours. */}
      <div className='max-md:-mx-4 max-md:overflow-x-clip max-md:px-4'>
        <div
          ref={body}
          data-sheet-sections
          className='max-md:[touch-action:pan-y_pinch-zoom]'
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          {children}
        </div>
      </div>
    </>
  );
}
