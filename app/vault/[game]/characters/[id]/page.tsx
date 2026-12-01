import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GiD10 } from 'react-icons/gi';
import { MdEdit, MdPictureAsPdf } from 'react-icons/md';
import { getCharacter, getCharacters } from '@/app/lib/data/characters';
import { GAMES, isGame } from '@/app/lib/games';
import { buttonGhost, buttonPrimary } from '@/app/ui/kit/styles';
import CharacterSheetView from '@/app/ui/characters/CharacterSheetView';
import DeleteCharacter from '@/app/ui/characters/DeleteCharacter';

export async function generateMetadata({ params }: PageProps<'/vault/[game]/characters/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const c = await getCharacter(id);
  return { title: c?.name || 'Character' };
}

export default async function CharacterPage({ params }: PageProps<'/vault/[game]/characters/[id]'>) {
  const { game, id } = await params;
  if (!isGame(game)) notFound();
  const record = await getCharacter(id);
  if (!record || record.game !== game) notFound();
  // Swiping the hero moves through the list in the Coterie/Pack/Cell's order.
  const list = await getCharacters(game);
  const index = list.findIndex((c) => c.id === id);
  const at = (i: number) => (list[i] ? { href: `/vault/${game}/characters/${list[i].id}`, record: list[i] } : undefined);
  const siblings = index < 0 ? undefined : { prev: at(index - 1), next: at(index + 1), index, count: list.length };

  return (
    <CharacterSheetView
      record={record}
      back={{ href: `/vault/${game}/characters`, label: `All ${GAMES[game].noun.many}` }}
      editablePortrait
      siblings={siblings}
      actions={
        <>
          <Link href={`/vault/${game}/characters/${id}/edit`} className={buttonPrimary}>
            <MdEdit aria-hidden className='size-4' /> Edit
          </Link>
          <Link href={`/vault/${game}/characters/${id}/play`} className={buttonGhost}>
            <GiD10 aria-hidden className='size-4' /> Play
          </Link>
          <Link href={`/vault/print/${id}`} className={`${buttonGhost} max-md:hidden`}>
            <MdPictureAsPdf aria-hidden className='size-4' /> PDF
          </Link>
          <DeleteCharacter id={id} game={game} name={record.name} />
        </>
      }
    />
  );
}
