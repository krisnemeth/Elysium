'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

/*
  Each button flips a native switch (<input type=checkbox switch>, iOS 18+) a
  different way. Tap each and note which ones tick. The real switch at the top
  is the baseline: if it doesn't tick, the phone's System Haptics are off
  (Settings → Sounds & Haptics).
*/

function hiddenNone() {
  const label = document.createElement('label');
  label.style.display = 'none';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  label.append(input);
  document.body.append(label);
  label.click();
  label.remove();
}

function hiddenZero() {
  const label = document.createElement('label');
  label.style.cssText = 'position:fixed;opacity:0;pointer-events:none;width:0;height:0;overflow:hidden';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  label.append(input);
  document.body.append(label);
  label.click();
  label.remove();
}

function inHead() {
  const label = document.createElement('label');
  label.ariaHidden = 'true';
  label.style.display = 'none';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  label.append(input);
  document.head.append(label);
  label.click();
  label.remove();
}

// Approach A: an invisible label for a hidden switch covers the control from inside.
function InnerTick() {
  return (
    <label aria-hidden className='absolute inset-0'>
      <input type='checkbox' tabIndex={-1} className='hidden' {...{ switch: '' }} />
    </label>
  );
}

// Approach B: on touch, one invisible label moves under the finger; its click is passed on to the control beneath.
function OverlayTick() {
  useEffect(() => {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;width:48px;height:48px;z-index:2147483647;display:none;-webkit-tap-highlight-color:transparent';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    input.style.display = 'none';
    label.append(input);
    document.body.append(label);
    let under: HTMLElement | null = null;
    let timer = 0;
    const hide = () => {
      label.style.display = 'none';
      under = null;
    };
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      const el = (e.target as Element).closest<HTMLElement>('[data-overlay-probe] :is(button, a[href])');
      if (!el || e.touches.length > 1) return;
      under = el;
      label.style.left = `${t.clientX - 24}px`;
      label.style.top = `${t.clientY - 24}px`;
      label.style.display = 'block';
      clearTimeout(timer);
      timer = window.setTimeout(hide, 1200);
    };
    const click = () => {
      const el = under;
      hide();
      el?.click();
    };
    document.addEventListener('touchstart', start, { capture: true, passive: true });
    label.addEventListener('click', click);
    return () => {
      document.removeEventListener('touchstart', start, { capture: true });
      label.remove();
      clearTimeout(timer);
    };
  }, []);
  return null;
}

// Round 4: the label from 14 is put inside the touched button at touchstart, so the tap lands on it.
function InjectTick() {
  useEffect(() => {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;z-index:1;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    input.style.display = 'none';
    label.append(input);
    // The switch's own click would reach the button as a second click.
    input.addEventListener('click', (e) => e.stopPropagation());
    const start = (e: TouchEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-inject-probe] button');
      if (!el || e.touches.length > 1) return;
      const r = el.getBoundingClientRect();
      Object.assign(label.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      el.append(label);
    };
    const done = () => setTimeout(() => label.remove(), 400);
    document.addEventListener('touchstart', start, { capture: true, passive: true });
    document.addEventListener('touchend', done, { capture: true, passive: true });
    document.addEventListener('touchcancel', done, { capture: true, passive: true });
    return () => {
      document.removeEventListener('touchstart', start, { capture: true });
      document.removeEventListener('touchend', done, { capture: true });
      document.removeEventListener('touchcancel', done, { capture: true });
      label.remove();
    };
  }, []);
  return null;
}

const row = 'flex w-full items-center justify-between gap-4 rounded-xl border border-bone/20 bg-bone/[0.04] px-4 py-4 text-left text-bone active:bg-bone/15';

export default function HapticsProbe() {
  const [info, setInfo] = useState('');
  const kept = useRef<HTMLLabelElement>(null);
  const keptInput = useRef<HTMLInputElement>(null);
  const visible = useRef<HTMLInputElement>(null);
  const visibleLabel = useRef<HTMLLabelElement>(null);
  const [log, setLog] = useState<string[]>([]);
  const note = (s: string) => setLog((l) => [`${new Date().toLocaleTimeString()} ${s}`, ...l].slice(0, 8));

  useEffect(() => {
    const id = requestAnimationFrame(() =>
      setInfo(`${navigator.userAgent} · vibrate: ${'vibrate' in navigator} · coarse: ${matchMedia('(pointer: coarse)').matches} · secure: ${isSecureContext}`),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <main data-haptic='off' className='mx-auto flex min-h-svh max-w-md flex-col gap-3 bg-ink p-5 font-sans text-bone'>
      <h1 className='font-display text-3xl'>Haptics probe</h1>
      <p className='text-sm text-bone/60'>Tap each row once. Note which give a tick.</p>

      <label ref={visibleLabel} className={row}>
        <span>0 · A real switch (baseline)</span>
        <input ref={visible} type='checkbox' {...{ switch: '' }} />
      </label>

      <button type='button' className={row} onClick={() => (hiddenNone(), note('1 display:none in body'))}>
        1 · Hidden switch, display: none (the app now)
      </button>
      <button type='button' className={row} onClick={() => (hiddenZero(), note('2 rendered, opacity 0'))}>
        2 · Hidden switch, rendered at opacity 0 (the landing&apos;s rail)
      </button>
      <button type='button' className={row} onClick={() => (inHead(), note('3 in <head>'))}>
        3 · Hidden switch in the document head
      </button>
      <button type='button' className={row} onClick={() => (kept.current?.click(), note('4 kept in page'))}>
        4 · A switch kept in the page, 1px and transparent
      </button>
      <button
        type='button'
        className={row}
        onPointerUp={() => (hiddenZero(), note('5 on pointerup'))}
      >
        5 · As 2, but on finger up (pointerup)
      </button>
      <button type='button' className={row} onTouchEnd={() => (hiddenZero(), note('6 on touchend'))}>
        6 · As 2, but on touchend
      </button>

      <h2 className='mt-4 font-display text-xl'>Round 2</h2>
      <p className='text-sm text-bone/60'>Your finger lands on the switch itself, or code flips one another way.</p>

      <label className={`${row} relative`}>
        <span>7 · Whole row is a switch&apos;s label (switch hidden)</span>
        <input type='checkbox' className='hidden' {...{ switch: '' }} onChange={() => note('7 label tap')} />
      </label>
      <div className={`${row} relative`}>
        <span>8 · Invisible switch stretched over the row</span>
        <input
          type='checkbox'
          aria-label='Probe 8'
          className='absolute inset-0 size-full cursor-pointer appearance-auto opacity-0'
          {...{ switch: '' }}
          onChange={() => note('8 stretched switch')}
        />
      </div>
      <div className={`${row} relative`}>
        <span>9 · As 8, at opacity 0.02</span>
        <input
          type='checkbox'
          aria-label='Probe 9'
          className='absolute inset-0 size-full cursor-pointer opacity-[0.02]'
          {...{ switch: '' }}
          onChange={() => note('9 stretched switch 0.02')}
        />
      </div>
      <label className={`${row} relative`}>
        <span>10 · Label for a tiny switch kept in the corner</span>
        <input type='checkbox' className='size-px opacity-0' {...{ switch: '' }} onChange={() => note('10 label for tiny switch')} />
      </label>
      <button type='button' className={row} onClick={() => (keptInput.current?.click(), note('11 input.click() on kept switch'))}>
        11 · Code clicks the kept switch itself (not its label)
      </button>
      <button
        type='button'
        className={row}
        onClick={() => {
          const v = visible.current;
          if (v) v.checked = !v.checked;
          visible.current?.dispatchEvent(new Event('change', { bubbles: true }));
          note('12 checked flipped');
        }}
      >
        12 · Code flips .checked on the real switch above
      </button>
      <button type='button' className={row} onClick={() => (visibleLabel.current?.click(), note('13 click real switch label'))}>
        13 · Code clicks row 0&apos;s label (a visible switch)
      </button>

      <h2 className='mt-4 font-display text-xl'>Round 3</h2>
      <p className='text-sm text-bone/60'>Like real controls. Each should tick <em>and</em> add a line to the log below.</p>

      <button type='button' className={`${row} relative`} onClick={() => note('14 button click ran')}>
        <span>14 · A button with a switch&apos;s label inside it</span>
        <InnerTick />
      </button>
      <a
        href='#nowhere'
        className={`${row} relative`}
        onClick={(e) => {
          e.preventDefault();
          note('15 link click ran');
        }}
      >
        <span>15 · A link that handles its own click (like the app&apos;s links)</span>
        <InnerTick />
      </a>
      <form
        className='contents'
        onSubmit={(e) => {
          e.preventDefault();
          note('16 form submitted');
        }}
      >
        <button type='submit' className={`${row} relative`}>
          <span>16 · A form&apos;s submit button with the label inside</span>
          <InnerTick />
        </button>
      </form>
      <div data-overlay-probe className='contents'>
        <button type='button' className={row} onClick={() => note('17 button click ran')}>
          17 · Plain button; a label slides under your finger (B)
        </button>
        <a
          href='#nowhere'
          className={row}
          onClick={(e) => {
            e.preventDefault();
            note('18 link click ran');
          }}
        >
          18 · Plain link; a label slides under your finger (B)
        </a>
      </div>
      <OverlayTick />

      <h2 className='mt-4 font-display text-xl'>Round 4</h2>
      <p className='text-sm text-bone/60'>Again: does it tick, and does a log line appear?</p>
      <a href='#nowhere' className={`${row} relative`} onClick={(e) => (e.preventDefault(), note('19 link click ran (should not)'))}>
        <span>19 · A link whose label opens the page itself</span>
        <label
          aria-hidden
          className='absolute inset-0 select-none [-webkit-tap-highlight-color:transparent]'
          onClick={(e) => {
            e.stopPropagation();
            note('19 label opened the link');
          }}
        >
          <input type='checkbox' tabIndex={-1} className='hidden' {...{ switch: '' }} />
        </label>
      </a>
      <div data-inject-probe className='contents'>
        <button type='button' className={`${row} relative`} onClick={() => note('20 button click ran')}>
          20 · Plain button; the label is added inside it when you touch it
        </button>
        <button type='button' className={row} onClick={() => note('21 button click ran')}>
          21 · As 20, on a button that isn&apos;t positioned (label placed by its size)
        </button>
      </div>
      <InjectTick />

      <h2 className='mt-4 font-display text-xl'>The app&apos;s own</h2>
      <p className='text-sm text-bone/60'>The listener every page now has. One tick, one log line each.</p>
      <div data-haptic='tap' className='contents'>
        <button type='button' className={row} onClick={() => note('22 button')}>
          22 · A plain button
        </button>
        <Link href='/lab/haptics#done' className={row} onClick={() => note('23 link')}>
          23 · A Next link (adds #done to the address)
        </Link>
      </div>

      <label ref={kept} aria-hidden className='pointer-events-none fixed top-0 left-0 size-px overflow-hidden opacity-0'>
        <input ref={keptInput} type='checkbox' tabIndex={-1} {...{ switch: '' }} />
      </label>

      <ol className='mt-2 text-xs text-bone/50'>
        {log.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ol>
      <p className='mt-auto text-[0.65rem] break-all text-bone/40'>{info}</p>
    </main>
  );
}
