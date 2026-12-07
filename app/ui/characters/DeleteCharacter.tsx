'use client';

import { useState, useTransition } from 'react';
import { MdDeleteOutline, MdMoreHoriz } from 'react-icons/md';
import { deleteCharacter } from '@/app/lib/actions/characters';
import type { Game } from '@/app/lib/games';
import { buttonGhost, buttonPrimarySmall } from '@/app/ui/kit/styles';
import MenuButton from '@/app/ui/kit/MenuButton';

// The sheet's "…" menu, for the rarer actions: Delete, which then asks before it deletes.
export default function DeleteCharacter({ id, game, name }: { id: string; game: Game; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();

  if (!confirming) {
    return (
      <MenuButton
        label='More actions'
        icon={<MdMoreHoriz aria-hidden className='size-5' />}
        up
        items={[{ label: `Delete ${name}`, icon: <MdDeleteOutline aria-hidden className='size-4' />, onSelect: () => setConfirming(true), danger: true }]}
        buttonClassName={`${buttonGhost} h-full px-3.5`}
      />
    );
  }
  return (
    <div role='group' aria-label={`Delete ${name}?`} className='col-span-full inline-flex items-center gap-2 rounded-lg border border-accent/50 bg-accent/10 p-1 pl-4 text-sm'>
      <span>Delete {name} for good?</span>
      <button
        type='button'
        disabled={pending}
        data-haptic='warning'
        onClick={() => start(() => deleteCharacter(id, game))}
        className={buttonPrimarySmall}
      >
        {pending ? 'Deleting…' : 'Delete'}
      </button>
      <button type='button' onClick={() => setConfirming(false)} className='rounded-lg px-3 py-1.5 text-bone/70 hover:text-bone'>
        Cancel
      </button>
    </div>
  );
}
