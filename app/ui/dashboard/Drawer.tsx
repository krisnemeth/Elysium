'use client';

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import clsx from 'clsx';
import { MdClose, MdMenu } from 'react-icons/md';
import { IslandBackdrop, useIsland } from '@/app/ui/kit/Island';

// Keep in step with the desk variants (app/globals.css).
const DESK_QUERY = '(min-width: 64rem) and (hover: hover)';

type DrawerState = { open: boolean; setOpen: (open: boolean) => void; button: React.RefObject<HTMLButtonElement | null> };
const DrawerContext = createContext<DrawerState | null>(null);

function useDrawer() {
  const state = use(DrawerContext);
  if (!state) throw new Error('Drawer parts need a DrawerProvider.');
  return state;
}

export function DrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const value = useMemo(() => ({ open, setOpen, button }), [open]);
  return <DrawerContext value={value}>{children}</DrawerContext>;
}

// The hamburger, wherever the top bar keeps it; on desktop the sidebar is always there, so it's hidden.
export function DrawerButton() {
  const { open, setOpen, button } = useDrawer();
  return (
    <button
      ref={button}
      type='button'
      aria-label='Menu'
      aria-expanded={open}
      aria-controls='side-drawer'
      onClick={() => setOpen(true)}
      className='grid size-10 place-items-center rounded-xl text-bone/80 transition-colors hover:bg-bone/[0.06] hover:text-bone focus-visible:outline-2 focus-visible:outline-accent desk:hidden'
    >
      <MdMenu aria-hidden className='size-6' />
    </button>
  );
}

/*
  One sidebar for every screen. With a mouse and room it stays fixed where
  `className` puts it (desk: classes). On phones it slides in from the right
  over everything, the hamburger's side; on tablets, either way up, at its usual
  width; with the page blurred behind by the same backdrop and timing as the
  navbar's menu (Island.tsx). Closed it's `invisible`: out of the tab order, and
  out of Safari's check for edge bars (app/globals.css). On touch screens it
  can be swiped away: the pane follows the finger to the right and the
  backdrop fades with it; let go past a third of its width, or with a flick,
  and it closes, else it slides back. Vertical moves scroll its links.
*/
export function Drawer({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const { open, setOpen, button } = useDrawer();
  const closeButton = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);
  useIsland({ open, onEscape: close, onBreakpoint: close, trigger: button, breakpoint: DESK_QUERY });

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const main = document.getElementById('main');
    main?.setAttribute('inert', '');
    return () => main?.removeAttribute('inert');
  }, [open]);

  // Following a link leaves the drawer behind.
  const onClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('a')) close();
  };

  // Swiping it closed (touch screens, below the desk layout).
  const pane = useRef<HTMLElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number; on: boolean; dx: number; lx: number; lt: number; v: number } | null>(null);
  const swiped = useRef(false);
  const follow = (dx: number | null) => {
    const el = pane.current;
    const bd = backdrop.current;
    if (!el) return;
    if (dx === null) {
      el.style.removeProperty('translate');
      el.style.removeProperty('transition');
      bd?.style.removeProperty('opacity');
      bd?.style.removeProperty('transition');
      return;
    }
    el.style.transition = 'none';
    el.style.translate = `${dx}px 0`;
    if (bd) {
      bd.style.transition = 'none';
      bd.style.opacity = String(Math.max(0, 1 - dx / el.offsetWidth));
    }
  };
  const swipeStart = (e: PointerEvent<HTMLElement>) => {
    swiped.current = false;
    if (!open || e.pointerType === 'mouse' || matchMedia(DESK_QUERY).matches) return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, dx: 0, lx: e.clientX, lt: e.timeStamp, v: 0 };
  };
  const swipeMove = (e: PointerEvent<HTMLElement>) => {
    const s = swipe.current;
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.on) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (dx <= 0 || Math.abs(dx) <= Math.abs(dy)) {
        swipe.current = null;
        return;
      }
      s.on = true;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - s.lt;
    if (dt > 0) s.v = 0.6 * ((e.clientX - s.lx) / dt) + 0.4 * s.v;
    s.lx = e.clientX;
    s.lt = e.timeStamp;
    // The pane stays under the finger; pulled the other way it stops at its open place.
    s.dx = Math.max(0, dx);
    follow(s.dx);
  };
  const swipeEnd = (e: PointerEvent<HTMLElement>, cancelled = false) => {
    const s = swipe.current;
    if (!s || e.pointerId !== s.id) return;
    swipe.current = null;
    if (!s.on) return;
    const width = pane.current?.offsetWidth ?? 1;
    const shut = !cancelled && (s.dx > width / 3 || (s.v > 0.4 && s.dx > 16));
    // From where the finger left it, the pane's own transition finishes the move.
    if (shut) flushSync(close);
    follow(null);
  };

  return (
    <>
      <IslandBackdrop ref={backdrop} open={open} onClose={close} className='z-[55] desk:hidden' />
      <aside
        id='side-drawer'
        aria-label={label}
        ref={pane}
        onClick={onClick}
        onPointerDown={swipeStart}
        onPointerMove={swipeMove}
        onPointerUp={(e) => swipeEnd(e)}
        onPointerCancel={(e) => swipeEnd(e, true)}
        // A swipe that started on a link isn't a tap on it.
        onClickCapture={(e) => {
          if (!swiped.current) return;
          swiped.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        className={clsx(
          'fixed z-[60] flex flex-col undesk:touch-pan-y undesk:**:touch-pan-y transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none desk:visible desk:z-40 desk:translate-x-0',
          'undesk:inset-x-2 undesk:top-[max(0.5rem,env(safe-area-inset-top))] undesk:bottom-[max(0.5rem,env(safe-area-inset-bottom))] sm:undesk:top-[max(1rem,env(safe-area-inset-top))] sm:undesk:right-4 sm:undesk:bottom-[max(1rem,env(safe-area-inset-bottom))] sm:undesk:left-auto sm:undesk:w-60',
          open ? 'visible translate-x-0' : 'invisible translate-x-[calc(100%+1.5rem)]',
          className,
        )}
      >
        <button
          ref={closeButton}
          type='button'
          aria-label='Close menu'
          onClick={close}
          className='absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-xl text-bone/80 transition-colors hover:bg-bone/[0.06] hover:text-bone focus-visible:outline-2 focus-visible:outline-accent desk:hidden'
        >
          <MdClose aria-hidden className='size-6' />
        </button>
        {children}
      </aside>
    </>
  );
}
