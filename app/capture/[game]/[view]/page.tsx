import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SideNav from '@/app/ui/dashboard/sidenav';
import Ambience from '@/app/ui/game/Ambience';
import PageHeader from '@/app/ui/kit/PageHeader';
import DiceRoller from '@/app/ui/dice/DiceRoller';
import DicePage from '@/app/ui/dice/DicePage';
import GuidedLoader from '@/app/ui/guided/GuidedLoader';
import CharacterEditor from '@/app/ui/sheets/CharacterEditor';
import SheetForm from '@/app/ui/sheets/SheetForm';
import VampireOverview from '@/app/ui/game/vampire/Overview';
import WerewolfOverview from '@/app/ui/game/werewolf/Overview';
import HunterOverview from '@/app/ui/game/hunter/Overview';
import { PreferencesProvider } from '@/app/ui/PreferencesContext';
import { DEFAULT_PREFERENCES } from '@/app/lib/preferences';
import { emptySheet } from '@/app/lib/sheets/empty';
import { CHARACTERS } from '@/app/lib/sample-characters';
import { GAMES, isGame } from '@/app/lib/games';
import CaptureMode from './CaptureMode';
import CharacterSheetView from '@/app/ui/characters/CharacterSheetView';
import { GiD10 } from 'react-icons/gi';
import { MdEdit } from 'react-icons/md';
import DeleteCharacter from '@/app/ui/characters/DeleteCharacter';
import { buttonGhost, buttonPrimary } from '@/app/ui/kit/styles';
import PlaySheet from '@/app/ui/play/PlaySheet';
import LoresheetEditor from '@/app/ui/loresheets/LoresheetEditor';
import { VAMPIRES } from '@/app/lib/starters/vampire';
import { WEREWOLVES } from '@/app/lib/starters/werewolf';
import { HUNTERS } from '@/app/lib/starters/hunter';
import { toCharacter, type CharacterRecord } from '@/app/lib/data/characters';
import Roster from '@/app/ui/characters/Roster';

// The owner's buttons, as stand-ins (nothing happens), so ?edit=1 shows the sheet's hero as its owner sees it.
const sampleActions = (
  <>
    <button type='button' className={buttonPrimary}>
      <MdEdit aria-hidden className='size-4' /> Edit
    </button>
    <button type='button' className={buttonGhost}>
      <GiD10 aria-hidden className='size-4' /> Play
    </button>
    <DeleteCharacter id='sample' game='vampire' name='this sample' />
  </>
);

// A starter as if it were saved, for the sheet and play views.
function sampleRecord(game: 'vampire' | 'werewolf' | 'hunter', backdrop: string | null = null, i = 0): CharacterRecord {
  const s = { vampire: VAMPIRES, werewolf: WEREWOLVES, hunter: HUNTERS }[game][i];
  return { id: i ? `sample-${i}` : 'sample', user_id: 'sample', game, name: s.name, faction: s.faction, portrait: s.portrait, backdrop, summary: s.summary, status: 'finished', sheet: s.sheet, starter_key: s.key, created_at: '', updated_at: '' };
}

export const metadata: Metadata = { title: 'Capture', robots: { index: false } };

/*
  Development only: the dashboard's own pieces (overview, dice, guided and
  classic creation, the chronicle table's dice column, the scene alone) in the dashboard
  shell, with the sample characters and no account, for recording the
  landing page's clips (scripts in the session scratchpad; the clips live in
  public/landing/). ?mode=light shows a game's second scene; the sheet takes
  ?backdrop=<setting> and ?edit=1; the roster is the Coterie/Pack/Cell list (the portrait's controls; saving fails, no account). Saving is off:
  the editors' save status is hidden, as nothing here is signed in.
*/
const VIEWS = ['overview', 'dice', 'guided', 'classic', 'roller', 'scene', 'sheet', 'play', 'lore', 'roster'] as const;

export default async function Capture({ params, searchParams }: PageProps<'/capture/[game]/[view]'>) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { game, view } = await params;
  const { mode, backdrop, edit, i: at } = await searchParams;
  if (!isGame(game) || !VIEWS.includes(view as (typeof VIEWS)[number])) notFound();
  const characters = CHARACTERS.filter((c) => c.game === game);

  if (view === 'scene') {
    // The scene alone, nothing in front of it, for the landing's themes.
    return (
      <div data-game={game} data-capture className='relative isolate min-h-svh bg-ink'>
        <CaptureMode mode={mode === 'light' ? 'light' : 'dark'} />
        <Ambience game={game} />
      </div>
    );
  }

  if (view === 'roller') {
    // The chronicle table's dice column, alone, for a portrait clip.
    return (
      <div data-game={game} data-capture className='relative isolate min-h-svh bg-ink p-4 text-bone'>
        <CaptureMode mode={mode === 'light' ? 'light' : 'dark'} />
        <Ambience game={game} />
        <div className='frame panel h-[calc(100svh-2rem)] p-4'>
          <DiceRoller game={game} compact />
        </div>
      </div>
    );
  }

  let body: React.ReactNode;
  if (view === 'overview') body = game === 'werewolf' ? <WerewolfOverview characters={characters} /> : game === 'hunter' ? <HunterOverview characters={characters} /> : <VampireOverview characters={characters} loresheets={[]} />;
  else if (view === 'dice')
    body = <DicePage game={game} />;
  else if (view === 'guided') body = <GuidedLoader game={game} />;
  else if (view === 'sheet') {
    // ?i= picks the starter; the others wait either side, to swipe to.
    const count = 3;
    const i = Math.min(count - 1, Math.max(0, Number(at) || 0));
    const query = (n: number) => `/capture/${game}/sheet?i=${n}${edit === '1' ? '&edit=1' : ''}${mode === 'light' ? '&mode=light' : ''}`;
    const near = (n: number) => (n >= 0 && n < count ? { href: query(n), record: sampleRecord(game, null, n) } : undefined);
    body = <CharacterSheetView record={sampleRecord(game, typeof backdrop === 'string' ? backdrop : null, i)} editablePortrait={edit === '1'} siblings={{ prev: near(i - 1), next: near(i + 1), index: i, count }} back={{ href: '#', label: `All ${GAMES[game].noun.many}` }} actions={edit === '1' ? sampleActions : undefined} />;
  }
  else if (view === 'roster') {
    // The game's starters as the Coterie/Pack/Cell lists them, the last a draft.
    const starters = { vampire: VAMPIRES, werewolf: WEREWOLVES, hunter: HUNTERS }[game];
    body = (
      <Roster
        characters={starters.map((s, i) =>
          toCharacter({ ...sampleRecord(game), id: s.key, name: s.name, faction: s.faction, portrait: s.portrait, summary: s.summary, status: i === starters.length - 1 ? 'draft' : 'finished' }),
        )}
      />
    );
  } else if (view === 'lore')
    body = (
      <LoresheetEditor
        id='sample'
        kind='npc'
        characters={[]}
        initial={{ title: 'Old Mags', character_id: null, content: { rumours: 'Seventy if she is a day, in a coat two sizes too big. Smells of coal tar soap and rain.' } }}
      />
    );
  else if (view === 'play') {
    const r = sampleRecord(game);
    body = <PlaySheet game={game} id={r.id} name={r.name} initialSheet={r.sheet} />;
  }
  else
    body = (
      <div className='flex flex-col gap-8'>
        <PageHeader eyebrow={`New ${GAMES[game].noun.one}`} title='Classic sheet' description='Fill it in as you would the printed sheet. Click a dot to set a rating, or use the arrow keys.' />
        <CharacterEditor game={game} id={null} initialSheet={emptySheet(game)}>
          <SheetForm game={game} />
        </CharacterEditor>
      </div>
    );

  return (
    <div data-game={game} data-capture className='relative isolate min-h-svh bg-ink text-bone'>
      <CaptureMode mode={mode === 'light' ? 'light' : 'dark'} />
      <Ambience game={game} />
      <SideNav game={game} />
      <main id='main' className='relative px-4 pt-[calc(6rem+env(safe-area-inset-top))] pb-16 md:pr-8 desk:pt-10 desk:pl-72'>
        <div className='mx-auto max-w-6xl'>
          <PreferencesProvider value={DEFAULT_PREFERENCES}>{body}</PreferencesProvider>
        </div>
      </main>
    </div>
  );
}
