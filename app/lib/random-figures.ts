import { GAMES_ORDER, type Game } from './games';
import { FIGURES } from './portrait-figures';

/*
  A character for each game's card, from the whole figures library (Elysium's
  generated cut-outs, any figure for any game): picked afresh on every request,
  on the server, so each visit shows new faces and nothing swaps after the page
  arrives. The three are always different people. Used by the overview's game
  cards and the landing's games section.
*/
export function pickFigures(): Record<Game, string> {
  const pool = FIGURES.map((f) => f.src);
  const picked: string[] = [];
  for (let i = 0; i < GAMES_ORDER.length; i++) {
    const at = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[at]] = [pool[at], pool[i]];
    picked.push(pool[i]);
  }
  return Object.fromEntries(GAMES_ORDER.map((g, i) => [g, picked[i]])) as Record<Game, string>;
}
