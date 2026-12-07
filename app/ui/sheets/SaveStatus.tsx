'use client';

import { MdCheck, MdErrorOutline } from 'react-icons/md';
import type { SaveState } from './useCharacterSave';

// The "Saving… / All changes saved" chip shown while editing or playing.
export default function SaveStatus({
  state,
  error,
  saved = 'All changes saved',
  onRetry,
  compact = false,
  className = '',
}: {
  state: SaveState;
  error: string;
  saved?: string;
  onRetry: () => void;
  // Just the icon (the words stay for screen readers); an error still shows Retry.
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    const label = state === 'saving' ? 'Saving…' : state === 'dirty' ? 'Unsaved changes' : state === 'error' ? error : saved;
    return (
      <span role='status' title={label} className={`grid size-10 place-items-center rounded-full border border-bone/10 bg-ink/75 text-bone/60 backdrop-blur-xl ${className}`}>
        {state === 'error' ? (
          <button type='button' onClick={onRetry} aria-label={`${error}. Retry`} className='grid size-full place-items-center rounded-full'>
            <MdErrorOutline aria-hidden className='size-5 text-accent' />
          </button>
        ) : state === 'saved' ? (
          <MdCheck aria-hidden className='size-5 text-accent' />
        ) : (
          <span aria-hidden className={`size-2 rounded-full bg-accent ${state === 'saving' ? 'animate-pulse' : 'opacity-50'}`} />
        )}
        {state !== 'error' && <span className='sr-only'>{label}</span>}
      </span>
    );
  }
  return (
    <span role='status' className={`inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-xs text-bone/60 backdrop-blur-md ${className}`}>
      {state === 'saving' && <span className='size-2 animate-pulse rounded-full bg-accent' />}
      {state === 'saved' && <MdCheck aria-hidden className='size-4 text-accent' />}
      {state === 'error' && <MdErrorOutline aria-hidden className='size-4 text-accent' />}
      {state === 'saving' ? 'Saving…' : state === 'dirty' ? 'Unsaved changes' : state === 'error' ? error : saved}
      {state === 'error' && (
        <button type='button' onClick={onRetry} className='ml-1 underline underline-offset-2 hover:text-bone'>
          Retry
        </button>
      )}
    </span>
  );
}
