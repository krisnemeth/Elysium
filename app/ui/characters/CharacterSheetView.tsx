import Link from 'next/link';
import type { ReactNode } from 'react';
import { MdArrowBack, MdEdit, MdImage, MdMoreHoriz, MdPictureAsPdf } from 'react-icons/md';
import { toCharacter, type CharacterRecord } from '@/app/lib/data/characters';

import { GAMES } from '@/app/lib/games';
import { ATTRIBUTES, SKILLS } from '@/app/lib/sheets/types';
import { xpTotals } from '@/app/lib/xp/costs';
import { GiD10 } from 'react-icons/gi';
import { buttonGhost, buttonPrimary, iconButtonGlass, panel } from '@/app/ui/kit/styles';
import { FactionMark, factionName } from '@/app/ui/game/FactionMark';
import Dots from '@/app/ui/characters/Dots';
import PortraitBanner from '@/app/ui/characters/PortraitBanner';
import HeroSwipe, { HeroPager } from '@/app/ui/characters/HeroSwipe';
import PortraitArt from '@/app/ui/characters/PortraitArt';
import { backdropOf, isCutout } from '@/app/lib/backdrops';
import DeleteCharacter from '@/app/ui/characters/DeleteCharacter';
import Stagger from '@/app/ui/kit/Stagger';
import SheetSections from '@/app/ui/sheets/SheetNav';

const label = 'text-[0.7rem] tracking-[0.2em] text-bone/50 uppercase';

// The identity card at the top of the sheet; its neighbours on the swipe track are drawn with it too.
const HERO = `character-card relative flex flex-col overflow-hidden max-md:h-[calc(100svh-env(safe-area-inset-top)-6rem)] max-md:min-h-[30rem] md:grid md:grid-cols-[18rem_1fr] ${panel}`;

// The owner's characters either side of this one, in the Coterie/Pack/Cell's order.
export type Neighbours = {
  prev?: { href: string; record: CharacterRecord };
  next?: { href: string; record: CharacterRecord };
  index: number;
  count: number;
};

/*
  A neighbour's hero as it waits beside this one on the swipe track: its
  picture, name and summary laid out exactly as the hero, with stand-ins for
  its buttons (they do nothing; the card is inert), so when the page arrives
  nothing moves or appears.
*/
function HeroGhost({ record, owner }: { record: CharacterRecord; owner: boolean }) {
  const c = toCharacter(record);
  const backdrop = isCutout(c.image.src) ? backdropOf(record.backdrop) : null;
  return (
    <div className={`${HERO} md:h-full`}>
      <span className={`${iconButtonGlass} absolute! top-3 left-3 z-20 md:hidden`}>
        <MdArrowBack className='size-4' />
      </span>
      {owner && (
        <span className={`${iconButtonGlass} absolute! top-3 right-3 z-20 pointer-fine:opacity-0`}>
          <MdImage className='size-4' />
        </span>
      )}
      <div className='relative min-h-56 flex-1 overflow-hidden max-md:-mb-20 md:min-h-96'>
        <div className='absolute inset-0 max-md:mask-[linear-gradient(to_bottom,black_50%,transparent_96%)]'>
          <PortraitArt src={c.image.src} unoptimized={c.image.unoptimized} name={c.name} backdrop={backdrop} layout='banner' sizes='(max-width: 768px) 100vw, 18rem' preload />
          <div className='absolute inset-0 max-md:hidden md:bg-linear-to-r md:from-transparent md:to-ink/30' />
        </div>
      </div>
      <div className='relative z-10 flex shrink-0 flex-col gap-3 p-5 md:gap-5 md:p-8'>
        <div className='flex items-center justify-between gap-3 md:items-start md:gap-4'>
          <div className='min-w-0'>
            <p className='text-xs tracking-[0.25em] text-accent uppercase max-md:hidden'>
              {GAMES[record.game].name} · {factionName(c) || GAMES[record.game].noun.one}
            </p>
            <p className='truncate font-display text-3xl leading-tight tracking-tight md:mt-2 md:text-6xl md:leading-none md:whitespace-normal'>{c.name}</p>
          </div>
          <FactionMark character={c} className='h-9 max-w-11 shrink-0 text-bone/60 [--knockout:transparent] md:h-12 md:max-w-14' />
        </div>
        {record.summary && <p className='max-w-[60ch] leading-relaxed text-pretty text-bone/70 max-md:line-clamp-3 max-md:text-sm'>{record.summary}</p>}
        <div className='max-md:hidden'>
          <ProfileList profile={record.sheet.profile} />
        </div>
        <div className={`mt-auto flex flex-col gap-3 pt-1 md:flex-row md:pt-2 ${owner ? '' : 'invisible'}`}>
          <div className='grid grid-cols-[1fr_1fr_auto] gap-2 md:flex md:gap-3'>
            <span className={buttonPrimary}>
              <MdEdit className='size-4' /> Edit
            </span>
            <span className={buttonGhost}>
              <GiD10 className='size-4' /> Play
            </span>
            <span className={`${buttonGhost} max-md:hidden`}>
              <MdPictureAsPdf className='size-4' /> PDF
            </span>
            <span className={`${buttonGhost} px-3.5`}>
              <MdMoreHoriz className='size-5' />
            </span>
          </div>
          <div className='h-1.5 md:hidden' />
        </div>
      </div>
    </div>
  );
}

// One block of the sheet; on phones each is a section of its own (SheetSections).
function Block({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-section={id} className={`scroll-mt-24 p-5 md:p-6 ${panel} ${className}`}>
      <h2 className='font-display text-2xl'>{title}</h2>
      <div className='mt-4'>{children}</div>
    </section>
  );
}

function Prose({ text }: { text?: string }) {
  if (!text) return <p className='text-sm text-bone/35'>Not written yet.</p>;
  return <p className='leading-relaxed whitespace-pre-line text-pretty text-bone/80'>{text}</p>;
}

const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

const PROFILE_LABELS: Record<string, string> = {
  concept: 'Concept',
  chronicle: 'Chronicle',
  ambition: 'Ambition',
  desire: 'Desire',
  predator: 'Predator type',
  sire: 'Sire',
  clan: 'Clan',
  generation: 'Generation',
  sect: 'Sect',
  pack: 'Pack',
  patron: 'Patron spirit',
  tribe: 'Tribe',
  auspice: 'Auspice',
  breed: 'Breed',
  cell: 'Cell',
  creed: 'Creed',
  drive: 'Drive',
  player: 'Player',
  resonance: 'Resonance',
};

// The profile's filled-in fields (concept, chronicle, clan…), beside the name from md up and a section of its own on phones.
function ProfileList({ profile }: { profile: Record<string, string | undefined> }) {
  return (
    <dl className='grid gap-x-8 gap-y-3 sm:grid-cols-2'>
      {Object.entries(PROFILE_LABELS)
        .filter(([k]) => profile[k])
        .map(([k, l]) => (
          <div key={k}>
            <dt className={label}>{l}</dt>
            <dd className='mt-0.5 text-bone/90'>{profile[k]}</dd>
          </div>
        ))}
    </dl>
  );
}

const TRACK_LABELS: Record<string, [string, number, 'dot' | 'box']> = {
  health: ['Health', 10, 'box'],
  willpower: ['Willpower', 10, 'box'],
  humanity: ['Humanity', 10, 'dot'],
  hunger: ['Hunger', 5, 'box'],
  rage: ['Rage', 5, 'box'],
  harano: ['Harano', 5, 'dot'],
  hauglosk: ['Hauglosk', 5, 'dot'],
  desperation: ['Desperation', 5, 'dot'],
  danger: ['Danger', 5, 'dot'],
};

/*
  A character sheet, read-only. The owner's page adds edit/play/delete actions
  and portrait upload; a Storyteller sees the same sheet without them.
*/
export default function CharacterSheetView({
  record,
  back,
  actions,
  editablePortrait = false,
  siblings,
}: {
  record: CharacterRecord;
  back: { href: string; label: string };
  actions?: ReactNode;
  editablePortrait?: boolean;
  // The owner's other characters in this game, to swipe to on phones.
  siblings?: Neighbours;
}) {
  const { game, id } = record;
  const c = toCharacter(record);
  const s = record.sheet;
  const pager = siblings && { prev: siblings.prev?.href, next: siblings.next?.href, index: siblings.index, count: siblings.count };
  const skillRows = Object.entries(SKILLS).map(([group, list]) => [group, list.filter((sk) => s.skills[sk]?.dots)] as const);
  const advantages = s.advantages.filter((a) => a.kind !== 'flaw');
  const flaws = s.advantages.filter((a) => a.kind === 'flaw');
  const xp = xpTotals(s);
  const powers = s.disciplines ? 'Disciplines' : s.gifts ? 'Gifts' : s.edges ? 'Edges' : null;
  const hasLore = !!(s.bane || s.favor || s.ban || s.tenets);
  const sections = [
    { id: 'profile', label: 'Profile', phoneOnly: true },
    { id: 'attributes', label: 'Attributes' },
    { id: 'trackers', label: 'Trackers' },
    { id: 'skills', label: 'Skills' },
    ...(powers ? [{ id: 'powers', label: powers }] : []),
    { id: 'experience', label: 'Experience' },
    { id: 'advantages', label: 'Advantages' },
    { id: 'convictions', label: 'Convictions' },
    ...(hasLore ? [{ id: 'lore', label: s.bane ? 'Bane' : 'Favor & ban' }] : []),
    { id: 'biography', label: 'Biography' },
  ];
  const profileList = <ProfileList profile={s.profile} />;

  return (
    <div className='flex flex-col gap-2 md:gap-8'>
      {/* Phones: the back button is on the card instead. */}
      <Link href={back.href} className='tap relative inline-flex items-center gap-1.5 self-start text-sm text-bone/60 transition-colors [--tap-h:32px] hover:text-bone max-md:hidden'>
        <MdArrowBack aria-hidden /> {back.label}
      </Link>

      {/*
        Identity. On phones it's the page's hero: the card fills the screen from
        under the top bar down to the browser's toolbar at its tallest (100svh,
        the small viewport, so Safari's and Android's toolbars both fit; less the
        top bar and a margin). The back and portrait buttons share its top row,
        the portrait takes the spare height, and the buttons sit at its foot,
        under the thumb. The game and clan line is left to
        larger screens; the clan symbol beside the name says it.
      */}
      <HeroSwipe
        key={id}
        siblings={pager}
        ghosts={siblings && { prev: siblings.prev && <HeroGhost record={siblings.prev.record} owner={editablePortrait} />, next: siblings.next && <HeroGhost record={siblings.next.record} owner={editablePortrait} /> }}
        className={HERO}
      >
        {/* On phones a banner, cropped to the head and shoulders; a cut-out figure can stand in a setting. */}
        <Link href={back.href} aria-label={back.label} className={`${iconButtonGlass} absolute! top-3 left-3 z-20 md:hidden`}>
          <MdArrowBack aria-hidden className='size-4' />
        </Link>
        <PortraitBanner id={id} game={game} name={c.name} src={c.image.src} unoptimized={c.image.unoptimized} backdrop={record.backdrop} editable={editablePortrait} />
        <div className='relative z-10 flex shrink-0 flex-col gap-3 p-5 md:gap-5 md:p-8'>
          <div className='flex items-center justify-between gap-3 md:items-start md:gap-4'>
            <div className='min-w-0'>
              <p className='text-xs tracking-[0.25em] text-accent uppercase max-md:hidden'>
                {GAMES[game].name} · {factionName(c) || GAMES[game].noun.one}
                {record.status === 'draft' && ' · draft'}
              </p>
              <h1 className='truncate font-display text-3xl leading-tight tracking-tight md:mt-2 md:text-6xl md:leading-none md:whitespace-normal'>
                {c.name}
                {record.status === 'draft' && <span className='ml-2 align-middle font-sans text-xs tracking-[0.2em] text-accent uppercase md:hidden'>Draft</span>}
              </h1>
            </div>
            <FactionMark character={c} className='h-9 max-w-11 shrink-0 text-bone/60 [--knockout:transparent] md:h-12 md:max-w-14' />
          </div>
          {record.summary && <p className='max-w-[60ch] leading-relaxed text-pretty text-bone/70 max-md:line-clamp-3 max-md:text-sm'>{record.summary}</p>}
          {/* On phones the profile is a section of its own. */}
          <div className='max-md:hidden'>{profileList}</div>
          {/* Phones: one row, the main two sharing it and an icon for the rest. */}
          {/* The pager sits at the foot, clear of the picture: dots under the buttons on phones, arrows beside them from md up. */}
          {(actions || siblings) && (
            <div className='mt-auto flex flex-col gap-3 pt-1 md:flex-row md:flex-wrap md:items-center md:justify-between md:pt-2'>
              {actions && <div className='grid grid-cols-[1fr_1fr_auto] gap-2 md:flex md:flex-wrap md:gap-3'>{actions}</div>}
              <HeroPager siblings={pager} />
            </div>
          )}
        </div>
      </HeroSwipe>

      <SheetSections sections={sections}>
      <Stagger className='grid gap-5 lg:grid-cols-2'>
        <Block id='profile' title='Profile' className='md:hidden'>
          {profileList}
        </Block>

        <Block id='attributes' title='Attributes'>
          <div className='grid gap-6 sm:grid-cols-3'>
            {Object.entries(ATTRIBUTES).map(([group, attrs]) => (
              <div key={group}>
                <p className={`${label} text-accent`}>{group}</p>
                <ul className='mt-2 flex flex-col gap-2'>
                  {attrs.map((a) => (
                    <li key={a} className='flex items-center justify-between gap-2 text-sm'>
                      {a} <Dots label={a} value={s.attributes[a]} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Block>

        <Block id='trackers' title='Trackers'>
          <ul className='flex flex-col gap-3'>
            {Object.entries(TRACK_LABELS)
              .filter(([k]) => k in s.trackers)
              .map(([k, [l, max, shape]]) => {
                const dmg = k === 'health' || k === 'willpower' ? s.damage?.[k] : undefined;
                const marked = dmg ? [dmg.superficial && `${dmg.superficial} superficial`, dmg.aggravated && `${dmg.aggravated} aggravated`].filter(Boolean).join(', ') : '';
                return (
                  <li key={k} className='flex items-center justify-between gap-4 text-sm'>
                    <span>
                      {l}
                      {marked && <span className='block text-xs text-accent'>{marked}</span>}
                      {k === 'humanity' && !!s.stains && <span className='block text-xs text-accent'>{s.stains} {s.stains === 1 ? 'stain' : 'stains'}</span>}
                    </span>
                    <Dots label={l} value={s.trackers[k]} max={max} shape={shape} />
                  </li>
                );
              })}
            {s.bloodPotency !== undefined && (
              <li className='flex items-center justify-between gap-4 text-sm'>
                <span>Blood Potency</span>
                <Dots label='Blood Potency' value={s.bloodPotency} max={10} />
              </li>
            )}
          </ul>
        </Block>

        <Block id='skills' title='Skills' className='lg:col-span-2'>
          <div className='grid gap-6 sm:grid-cols-3'>
            {skillRows.map(([group, list]) => (
              <div key={group}>
                <p className={`${label} text-accent`}>{group}</p>
                <ul className='mt-2 flex flex-col gap-2'>
                  {list.length ? (
                    list.map((sk) => (
                      <li key={sk} className='flex items-center justify-between gap-2 text-sm'>
                        <span>
                          {sk}
                          {s.skills[sk]?.specialty && <span className='block text-xs text-bone/50 italic'>{s.skills[sk]!.specialty}</span>}
                        </span>
                        <Dots label={sk} value={s.skills[sk]!.dots} />
                      </li>
                    ))
                  ) : (
                    <li className='text-sm text-bone/35'>None</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </Block>

        {s.disciplines && (
          <Block id='powers' title='Disciplines'>
            <ul className='flex flex-col gap-4'>
              {s.disciplines.map((d) => (
                <li key={d.name}>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-display text-lg'>{d.name}</span>
                    <Dots label={d.name} value={d.dots} />
                  </div>
                  <p className='text-sm text-bone/60'>{d.powers.filter(Boolean).join(' · ')}</p>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {s.gifts && (
          <Block id='powers' title='Renown, gifts & rites'>
            {s.renown && (
              <ul className='mb-5 flex flex-col gap-2'>
                {(['glory', 'honor', 'wisdom'] as const).map((r) => (
                  <li key={r} className='flex items-center justify-between gap-3 border-b border-bone/[0.07] pb-2 text-sm capitalize'>
                    {r} <Dots label={r} value={s.renown![r]} />
                  </li>
                ))}
              </ul>
            )}
            <ul className='flex flex-col gap-2'>
              {s.gifts.map((g) => (
                <li key={g.name} className='flex items-baseline justify-between gap-3 border-b border-bone/[0.07] pb-2'>
                  <span className='font-display text-lg'>{g.name}</span>
                  <span className={label}>{g.source}</span>
                </li>
              ))}
            </ul>
            {!!s.rites?.length && <p className='mt-3 text-sm text-bone/60'>Rites: {s.rites.join(' · ')}</p>}
          </Block>
        )}

        {s.edges && (
          <Block id='powers' title='Edges & perks'>
            <ul className='flex flex-col gap-3'>
              {s.edges.map((e) => (
                <li key={e.name}>
                  <span className='font-display text-lg'>{e.name}</span>
                  {e.perks.map((p) => (
                    <p key={p} className='text-sm text-bone/60'>Perk: {p}</p>
                  ))}
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block id='experience' title='Experience'>
          <dl className='grid grid-cols-3 gap-3 text-center'>
            {[
              ['Available', xp.available],
              ['Earned', xp.earned],
              ['Spent', xp.spent],
            ].map(([l, v]) => (
              <div key={l}>
                <dd className='font-display text-3xl tabular-nums'>{v}</dd>
                <dt className={label}>{l}</dt>
              </div>
            ))}
          </dl>
          {!!s.xp?.length && (
            <ol className='mt-5 flex flex-col'>
              {[...s.xp].reverse().slice(0, 5).map((e) => (
                <li key={e.id} className='flex items-baseline justify-between gap-3 border-b border-bone/[0.07] py-2 text-sm'>
                  <span>{e.note}</span>
                  <span className={`shrink-0 tabular-nums ${e.kind === 'spent' ? 'text-accent' : 'text-bone/70'}`}>
                    {e.kind === 'spent' ? '−' : '+'}
                    {e.amount}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Block>

        <Block id='advantages' title='Advantages & flaws'>
          <ul className='flex flex-col gap-2'>
            {[...advantages, ...flaws].map((a, i) => (
              <li key={i} className='flex items-start justify-between gap-3 border-b border-bone/[0.07] pb-2 text-sm'>
                <span>
                  <span className={a.kind === 'flaw' ? 'text-accent' : ''}>{a.name}</span>
                  {a.note && <span className='block text-xs text-bone/50'>{a.note}</span>}
                </span>
                <Dots label={a.name} value={a.dots} />
              </li>
            ))}
          </ul>
        </Block>

        <Block id='convictions' title='Convictions & touchstones'>
          <ul className='flex flex-col gap-3'>
            {s.convictions.map((cv, i) => (
              <li key={i}>
                <p className='font-display text-lg leading-snug'>“{cv.conviction}”</p>
                <p className='text-sm text-bone/60'>{cv.touchstone}</p>
              </li>
            ))}
            {!s.convictions.length && <li className='text-sm text-bone/35'>None yet.</li>}
          </ul>
        </Block>

        {(s.bane || s.favor || s.ban || s.tenets) && (
          <Block id='lore' title={s.bane ? 'Bane & tenets' : 'Favor & ban'}>
            <div className='flex flex-col gap-4 text-sm'>
              {s.bane && <div><p className={label}>Clan bane</p><Prose text={s.bane} /></div>}
              {s.tenets && <div><p className={label}>Chronicle tenets</p><Prose text={s.tenets} /></div>}
              {(s.favor || s.ban) && (
                <>
                  <div><p className={label}>Favor</p><Prose text={s.favor} /></div>
                  <div><p className={label}>Ban</p><Prose text={s.ban} /></div>
                </>
              )}
            </div>
          </Block>
        )}

        <Block id='biography' title='Biography' className='lg:col-span-2'>
          <dl className='mb-5 grid gap-4 sm:grid-cols-2'>
            <div>
              <dt className={label}>Born</dt>
              <dd>{fmtDate(s.biography.born)}</dd>
            </div>
            <div>
              <dt className={label}>{game === 'vampire' ? 'Embraced' : game === 'werewolf' ? 'First Change' : 'The Reckoning'}</dt>
              <dd>{fmtDate(s.biography.turned)}</dd>
            </div>
          </dl>
          <div className='grid gap-6 md:grid-cols-2'>
            <div>
              <p className={label}>Appearance</p>
              <Prose text={[s.biography.appearance, s.biography.features].filter(Boolean).join('\n\n')} />
            </div>
            <div>
              <p className={label}>History</p>
              <Prose text={s.biography.history} />
            </div>
          </div>
          {s.notes && (
            <div className='mt-6'>
              <p className={label}>Notes</p>
              <Prose text={s.notes} />
            </div>
          )}
        </Block>
      </Stagger>
      </SheetSections>
    </div>
  );
}
