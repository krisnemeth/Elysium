import CharacterRow from '@/app/ui/dashboard/CharacterRow';
import { panel } from '@/app/ui/kit/styles';
import type { Character } from '@/app/lib/sample-characters';

/*
  The Coterie, Pack or Cell: one list, the same in every game. The full
  picture is the character's own page; here each is a row to find them by.
  The Cell's list keeps the manila edge (.character-card in app/games.css).
*/
export default function Roster({ characters }: { characters: Character[] }) {
  return (
    <ul className={`character-card grid gap-x-4 gap-y-1 p-2 md:p-3 lg:grid-cols-2 ${panel}`}>
      {characters.map((c) => (
        <CharacterRow key={c.slug} character={c} showStatus roomy />
      ))}
    </ul>
  );
}
