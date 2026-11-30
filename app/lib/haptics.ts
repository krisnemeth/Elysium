/*
  A small buzz under the finger. Android uses navigator.vibrate, from code at any
  moment. iPhones have no vibration API; since iOS 18 a native switch ticks, but only
  when the finger itself lands on the switch or its label: flipping one from code never
  ticks (tested on the phone, /lab/haptics). So on iPhones `touchTicks()` slips a label
  for a hidden switch inside the control being touched, the tap lands on it and ticks,
  and the click carries on to the control. Moments with no tap of a control (dice
  landing, a save failing, a swipe) only reach Android.
  Per device, not per account: Settings turns it off in localStorage.
*/
export type Haptic = 'select' | 'tap' | 'heavy' | 'success' | 'warning' | 'error';

const VIBRATE: Record<Haptic, number | number[]> = {
  select: 6,
  tap: 10,
  heavy: 28,
  success: [12, 70, 22],
  warning: [24, 90, 24],
  error: [34, 60, 34, 60, 44],
};

const KEY = 'elysium-haptics';

export function hapticsOn() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setHapticsOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
}

export function haptic(kind: Haptic = 'tap') {
  if (typeof window === 'undefined' || !hapticsOn() || !matchMedia('(pointer: coarse)').matches) return;
  if ('vibrate' in navigator) navigator.vibrate(VIBRATE[kind]);
}

// What a tick can ride on: things you tap. Fields, real switches and labels are left alone (fields must focus; switches tick by themselves).
const TICKABLE = "button, a[href], summary, [role='button'], [role='tab'], [role='radio'], [role='switch']";

/*
  iPhones: a label for a hidden switch, placed over the control when the finger
  touches it, inside it, so the tap lands on the label: the switch flips (the tick)
  and the click bubbles on to the control as usual. A link's own click handler would
  cancel the label (Next's Link calls preventDefault), so for links the label's click
  stops there and the link is clicked again from code. The switch's own click
  stops at once, or the control would see two. Returns the cleanup.
*/
export function touchTicks(skip: (el: Element) => boolean) {
  if ('vibrate' in navigator) return () => {};
  let host: HTMLElement | null = null;
  let current: HTMLLabelElement | null = null;
  let timer = 0;
  const detach = () => {
    clearTimeout(timer);
    current?.remove();
    current = null;
    host = null;
  };
  // A fresh switch for every touch, always off: iOS ticks only one way, so reusing one ticked every other tap.
  const make = () => {
    const l = document.createElement('label');
    l.setAttribute('aria-hidden', 'true');
    l.dataset.haptic = 'off';
    l.style.cssText = 'position:fixed;left:0;top:0;z-index:1;margin:0;padding:0;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    input.style.display = 'none';
    l.append(input);
    input.addEventListener('click', (e) => e.stopPropagation());
    l.addEventListener('click', (e) => {
      const link = host instanceof HTMLAnchorElement ? host : null;
      if (!link) return;
      e.stopPropagation();
      detach();
      link.click();
    });
    return l;
  };

  const start = (e: TouchEvent) => {
    if (e.touches.length > 1 || !hapticsOn() || !(e.target instanceof Element)) return;
    const el = e.target.closest<HTMLElement>(TICKABLE);
    if (!el || el.matches(':disabled, [aria-disabled="true"]') || el.closest('input, textarea, select, label, [contenteditable]') || skip(el)) return;
    detach();
    host = el;
    const label = make();
    // Fixed, but measured back from where it lands, in case a transformed (or scaled) ancestor moved its origin.
    label.style.width = label.style.height = '100px';
    el.append(label);
    const origin = label.getBoundingClientRect();
    const sx = origin.width / 100 || 1;
    const sy = origin.height / 100 || 1;
    const r = el.getBoundingClientRect();
    // Controls with the tap utility reach further than they're drawn (its ::before): cover that too.
    const reach = el.classList.contains('tap') ? getComputedStyle(el, '::before') : null;
    const w = Math.max(r.width, parseFloat(reach?.width ?? '') || 0);
    const h = Math.max(r.height, parseFloat(reach?.height ?? '') || 0);
    Object.assign(label.style, {
      left: `${(r.left + (r.width - w) / 2 - origin.left) / sx}px`,
      top: `${(r.top + (r.height - h) / 2 - origin.top) / sy}px`,
      width: `${w / sx}px`,
      height: `${h / sy}px`,
    });
    current = label;
  };
  const end = () => {
    clearTimeout(timer);
    timer = window.setTimeout(detach, 450);
  };
  document.addEventListener('touchstart', start, { capture: true, passive: true });
  document.addEventListener('touchend', end, { capture: true, passive: true });
  document.addEventListener('touchcancel', end, { capture: true, passive: true });
  return () => {
    document.removeEventListener('touchstart', start, { capture: true });
    document.removeEventListener('touchend', end, { capture: true });
    document.removeEventListener('touchcancel', end, { capture: true });
    detach();
  };
}
