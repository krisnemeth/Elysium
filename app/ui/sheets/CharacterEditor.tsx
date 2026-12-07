'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { GiD10 } from 'react-icons/gi';
import { MdVisibility } from 'react-icons/md';
import { GAMES, type Game } from '@/app/lib/games';
import type { Sheet } from '@/app/lib/sheets/types';
import { setCharacterStatus } from '@/app/lib/actions/characters';
import { buttonGhost } from '@/app/ui/kit/styles';
import PortraitPicker from '@/app/ui/characters/PortraitPicker';
import { SheetProvider } from './SheetContext';
import { TabsEnd } from './SheetNav';
import SaveStatus from './SaveStatus';
import { useCharacterSave } from './useCharacterSave';

const chip = `${buttonGhost} bg-ink/70 px-4 py-1.5 text-xs backdrop-blur-md`;

/*
  Holds the sheet being edited and autosaves it. A new character is created
  on its first save; after that, changes update the same row.
*/
export default function CharacterEditor({
  game,
  id: initialId,
  initialSheet,
  initialStatus = 'draft',
  portrait,
  children,
}: {
  game: Game;
  id: string | null;
  initialSheet: Sheet;
  initialStatus?: 'draft' | 'finished';
  portrait?: string | null;
  children: ReactNode;
}) {
  const { sheet, update, state, error, id, retry, ensureId } = useCharacterSave(game, initialId, initialSheet, (newId) =>
    // Keep editing in place; the URL now points at the saved character.
    window.history.replaceState(null, '', `/vault/${game}/characters/${newId}/edit`),
  );
  const [status, setStatus] = useState(initialStatus);

  const toggleStatus = async () => {
    if (!id) return;
    const next = status === 'draft' ? 'finished' : 'draft';
    setStatus(next);
    const result = await setCharacterStatus(id, game, next);
    if (!result.ok) setStatus(status);
  };

  const saved = id ? 'All changes saved' : 'Start typing to create this character';
  return (
    <SheetProvider value={{ sheet, update }}>
      {/* Phones: only the tabs stay pinned, with the save status at their end; these actions scroll away with the page's top. */}
      <div className='-mx-1 mb-2 flex flex-wrap items-center gap-2 md:sticky md:top-20 md:z-30 md:justify-end'>
        <SaveStatus
          // Until it's saved, the hint stays in words on phones too.
          className={id ? 'mr-auto max-md:hidden' : 'mr-auto'}
          state={state}
          error={error}
          saved={saved}
          onRetry={() => void retry()}
        />
        {id && (
          <>
            <button type='button' onClick={toggleStatus} className={chip} aria-pressed={status === 'finished'}>
              {status === 'finished' ? 'Finished · mark as draft' : 'Draft · mark as finished'}
            </button>
            <Link href={`/vault/${game}/characters/${id}/play`} className={chip}>
              <GiD10 aria-hidden /> Play
            </Link>
            <Link href={`/vault/${game}/characters/${id}`} className={chip}>
              <MdVisibility aria-hidden /> View
            </Link>
          </>
        )}
      </div>
      <TabsEnd value={<SaveStatus compact state={state} error={error} saved={saved} onRetry={() => void retry()} />}>{children}</TabsEnd>
      {/* The portrait comes last, after the rest of the sheet. */}
      <section aria-label='Portrait' className='mt-8'>
        <PortraitPicker id={id} ensureId={ensureId} game={game} name={sheet.profile.name ?? ''} src={portrait ?? GAMES[game].figure.src} />
      </section>
    </SheetProvider>
  );
}
