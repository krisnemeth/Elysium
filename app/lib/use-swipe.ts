'use client';

import { useRef, type TouchEvent } from 'react';
import { haptic } from '@/app/lib/haptics';

// Controls that keep a sideways drag for themselves (dot sliders, fields, the setting chooser's strip).
const OWN_GESTURES = '[role=slider], input, textarea, select, [data-own-swipe]';

/*
  A sideways swipe, the phone sheet's one gesture: the section stepper and
  the hero card (to the next character) both use it. While the finger is
  down it reports the drag to `onDrag`, if given (the hero follows it; the
  stepper doesn't). Past a fifth of the element's width, or on a flick, it
  calls `onSwipe` with +1 (swiped left: next) or -1 (previous), once, with a
  tick; otherwise, or when `onSwipe` returns false, `onCancel`. A drag that
  starts mostly vertical is left to the browser's scroll.
  Spread the handlers on the element and give it `touch-action: pan-y
  pinch-zoom` so the browser leaves sideways movement to us.
*/
export function useSwipe(
  onSwipe: (by: 1 | -1) => boolean | void,
  enabled = true,
  { onDrag, onCancel }: { onDrag?: (dx: number) => void; onCancel?: () => void } = {},
) {
  const drag = useRef<{ x: number; y: number; axis: 'x' | 'y' | null; dx: number; lastX: number; lastT: number; v: number; width: number } | null>(null);

  const onTouchStart = (e: TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    drag.current =
      enabled && e.touches.length === 1 && !(e.target as Element).closest(OWN_GESTURES)
        ? { x: touch.clientX, y: touch.clientY, axis: null, dx: 0, lastX: touch.clientX, lastT: e.timeStamp, v: 0, width: e.currentTarget.offsetWidth }
        : null;
  };
  const onTouchMove = (e: TouchEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const touch = e.touches[0];
    const dx = touch.clientX - d.x;
    const dy = touch.clientY - d.y;
    if (!d.axis) {
      // Decided once, and only a clearly sideways drag is ours: a scroll that wobbles at its start stays a scroll.
      if (Math.hypot(dx, dy) < 12) return;
      d.axis = Math.abs(dx) > Math.abs(dy) * 1.5 ? 'x' : 'y';
      if (d.axis === 'y') {
        drag.current = null;
        return;
      }
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.v = (touch.clientX - d.lastX) / dt;
    d.lastX = touch.clientX;
    d.lastT = e.timeStamp;
    d.dx = dx;
    onDrag?.(dx);
  };
  const onTouchEnd = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.axis !== 'x') return;
    const flick = Math.abs(d.v) > 0.35 && Math.abs(d.dx) > 24 && Math.sign(d.v) === Math.sign(d.dx);
    // onSwipe returns false when there's nothing that way (the first or last).
    if ((Math.abs(d.dx) > d.width * 0.2 || flick) && onSwipe(d.dx < 0 ? 1 : -1) !== false) haptic('select');
    else onCancel?.();
  };

  return { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel: onTouchEnd };
}
