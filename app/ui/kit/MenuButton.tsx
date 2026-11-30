'use client';

import clsx from 'clsx';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type MenuItem = { label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean };

/*
  A button that opens a short menu of actions (the sheet's portrait menu and
  its "…" menu). The menu opens below the button, or above with `up`, aligned
  to its right edge; it closes on a choice, a tap elsewhere or Escape.
*/
export default function MenuButton({
  label,
  icon,
  items,
  up = false,
  disabled = false,
  className,
  buttonClassName,
  onOpenChange,
}: {
  label: string;
  icon: ReactNode;
  items: MenuItem[];
  up?: boolean;
  disabled?: boolean;
  className?: string;
  buttonClassName: string;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpenState] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpenState(false);
      onOpenChange?.(false);
    };
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={root} className={clsx('relative', className)}>
      {open && (
        <ul
          role='menu'
          aria-label={label}
          className={clsx(
            'absolute right-0 z-40 w-56 overflow-hidden rounded-xl border border-bone/15 bg-ink p-1 shadow-[0_1rem_2.5rem_rgb(0_0_0/0.6)] backdrop-blur-xl',
            up ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {items.map((item) => (
            <li key={item.label} role='none'>
              <button
                type='button'
                role='menuitem'
                disabled={disabled}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className={clsx(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-bone/[0.07] focus-visible:bg-bone/[0.07] focus-visible:outline-hidden disabled:opacity-50',
                  item.danger ? 'text-accent hover:text-accent' : 'text-bone/85 hover:text-bone',
                )}
              >
                {item.icon}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type='button' aria-haspopup='menu' aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)} className={buttonClassName}>
        {icon}
      </button>
    </div>
  );
}
