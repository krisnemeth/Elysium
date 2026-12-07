/*
  The changelog at /changelog: what changed, post by post, newest first. Each
  post is one step of the rebuild that began in October 2026; the last is the
  2024 app it started from. Pictures live in public/changelog/ (the 2024 ones
  are screenshots of the old app; the rest are captured from the app with
  sample data), clips are the landing's own (public/landing/).
*/

export type ChangelogMedia =
  // Landscape pictures; `wide` gives each its own row.
  | { kind: 'image'; src: string; alt: string; width: number; height: number }
  | { kind: 'gallery'; items: { src: string; label: string; width: number; height: number }[]; columns?: 2 | 3 }
  // Phone screens, side by side.
  | { kind: 'phones'; items: { src: string; label: string }[] }
  | { kind: 'video'; src: string; poster: string; alt: string };

export type Post = {
  // The post's anchor (#id).
  id: string;
  // ISO date it was built.
  date: string;
  title: string;
  intro: string;
  media: ChangelogMedia[];
  items?: string[];
  outro?: string;
};

const desk = (src: string, alt: string) => ({ kind: 'image' as const, src, alt, width: 1440, height: 900 });

export const CHANGELOG: Post[] = [
  {
    id: 'neutral-colour',
    date: '2026-12-07',
    title: 'Colour on neutral ground',
    intro:
      'The pages all three games share (the overview, New character, Loresheets, Settings, Friends) were black and white, with a game’s colour only under the pointer. On a phone, where nothing is hovered, they never had any colour at all. Now each game brings its own colour onto its own things.',
    media: [desk('/changelog/overview-colour.webp', 'The overview: the three game cards each lit from below in red, green and amber, with the faction marks in Drafts in their game’s colour')],
    items: [
      'Game cards: a wash of the game’s colour rises from each card’s foot, and its logo takes the colour too',
      'Marks and icons: faction marks and loresheet icons carry their game’s colour at rest',
      'Portraits: the faces in lists are in full colour',
      'The city: the backdrop gets back some of its own street-light colour',
      'Candle: neutral ground has a colour of its own, a warm gold that belongs to none of the games, for its buttons and focus rings',
    ],
    outro: 'Hover or press any of them and it still lights up fully.',
  },
  {
    id: 'one-list',
    date: '2026-12-01',
    title: 'One list, and a swipe between characters',
    intro:
      'Each game had its own way of showing its characters: Gothic windows for the Coterie, a moon cycle for the Pack, a case board for the Cell. They’re now one list for every game, and the full-size picture is kept for the character’s own page, where the card can be swiped to the next character.',
    media: [
      { kind: 'image', src: '/changelog/roster.webp', alt: 'The Coterie as a list: each character’s face, name, clan and a line of their story', width: 1440, height: 430 },
      { kind: 'phones', items: [{ src: '/changelog/swipe.webp', label: 'Halfway through a swipe: the next character comes in from the edge' }] },
    ],
    items: [
      'Swipe on phones: drag the character card and the next one comes in with it; let go and it slides the rest of the way',
      'Trackpads: a two-finger swipe does the same, and a scroll that drifts sideways never moves the card',
      'Keys and buttons: the arrow keys, dots under the card on phones, and previous and next buttons with a count on larger screens',
      'Games open on their list: a game’s address goes straight to its Coterie, Pack or Cell, with the game’s greeting at the top',
      'Back goes back to the list, however many characters you passed',
    ],
  },
  {
    id: 'phone-character',
    date: '2026-11-30',
    title: 'The character page on phones',
    intro:
      'On a phone, a character’s page now opens on the character: their picture fills the screen down to the browser’s toolbar, with their name, their story in a line or two, and Edit and Play under your thumb.',
    media: [
      {
        kind: 'phones',
        items: [
          { src: '/changelog/hero-vampire.webp', label: 'A Brujah' },
          { src: '/changelog/hero-setting.webp', label: 'In a setting: the back alley' },
          { src: '/changelog/hero-hunter.webp', label: 'A Hunter' },
        ],
      },
    ],
    items: [
      'A library of figures: 254 new full-length characters to choose from, for any game, alongside the official art',
      'Settings: a figure can stand in a place (a haven, a back alley, the harbour, the woods), tinted to suit whichever theme you’re in',
      'Sections one at a time: a bar stays at the top with the section’s name; tap it for all of them, or swipe sideways',
      'Haptics: buttons tick under your finger on iPhone and Android, and you can turn it off in Settings',
    ],
  },
  {
    id: 'phones',
    date: '2026-11-11',
    title: 'Made for phones, round one',
    intro: 'Elysium worked on phones before. Now it’s built for them.',
    media: [
      {
        kind: 'phones',
        items: [
          { src: '/changelog/sections.webp', label: 'A sheet, one section at a time' },
          { src: '/changelog/play-phone.webp', label: 'Play mode: Condition and Roll' },
          { src: '/changelog/dice-phone.webp', label: 'The dice, tray first' },
        ],
      },
    ],
    items: [
      'Sheets by section: long sheets show one part at a time instead of one long scroll',
      'Play mode in two tabs: your condition (Health, Willpower, Hunger and the rest) and your roll',
      'Dice tray first: the dice page fits the screen, with the tray at the top',
      'Bigger targets: dots and small buttons are easier to hit with a finger without looking any bigger, and a rating can be set by dragging along its dots',
      'Tooltips work on touch',
      'Chronicle tables stay on tablets and computers, where there’s room for them',
    ],
  },
  {
    id: 'overview',
    date: '2026-11-05',
    title: 'One overview for everything',
    intro:
      'After logging in you now land on one page for all three games: a card for each game that unfolds to show its characters, and your drafts and loresheets from all of them, sized to fit a laptop screen without scrolling.',
    media: [desk('/changelog/overview-grey.webp', 'The overview as it was first built: greeting, three game cards, drafts and loresheets, in black and white')],
    items: [
      'Neutral ground: the pages the games share have their own look, a city at night in black and white, so no game’s theme takes them over',
      'One navigation per place: a menu bar on the public pages, a sidebar once you’re in',
      'Drawers on phones and tablets: the sidebar slides in from the right, and a swipe sends it away',
      'New character art across the app',
      'Chronicles are marked Soon while they’re reworked; open tables and shared links still work',
    ],
  },
  {
    id: 'cover',
    date: '2026-11-03',
    title: 'A new front door',
    intro:
      'The landing page is now a cover: six characters, one for each theme, each standing in their own scene with weather moving through it. Pick a game’s logo to turn to its characters; the sections below follow the colours of the one you chose.',
    media: [
      {
        kind: 'gallery',
        columns: 3,
        items: [
          { src: '/changelog/cover-masquerade.webp', label: 'Masquerade', width: 1440, height: 900 },
          { src: '/changelog/cover-forest.webp', label: 'Moonlit forest', width: 1440, height: 900 },
          { src: '/changelog/cover-hideout.webp', label: 'The hideout', width: 1440, height: 900 },
        ],
      },
    ],
    items: [
      'A section for everything: the games, creation, the vault, themes, dice and chronicles, each with a short clip of the real app',
      'iPhone edges: the page runs under Safari’s bars, and the status bar and toolbar take the scene’s colour',
      'It remembers: the cover you chose last is the one you come back to',
    ],
  },
  {
    id: 'security-oct',
    date: '2026-10-28',
    title: 'Security update',
    intro: 'Elysium moved to Next.js 16.4.3, which fixes two security problems in the framework underneath it. Nothing changes for you.',
    media: [],
  },
  {
    id: 'frames',
    date: '2026-10-12',
    title: 'Frames with some weight to them',
    intro:
      'Theme frames used to be drawn with CSS. Three of them are now built as small 3D scenes and rendered once into images: rock with dripping stone for the cave, bark grown over with moss and ivy for the forest, and an old steel pipe for the hideout.',
    media: [
      {
        kind: 'gallery',
        columns: 3,
        items: [
          { src: '/changelog/frame-cave.webp', label: 'The cave', width: 720, height: 450 },
          { src: '/changelog/frame-forest.webp', label: 'Moonlit forest', width: 720, height: 450 },
          { src: '/changelog/frame-hideout.webp', label: 'The hideout', width: 720, height: 450 },
        ],
      },
    ],
    items: [
      'The hideout: a basement den with a lamp at the top right, a valve, an ammo can and spent shells on the pipe, rust only where pipes rust',
      'One recipe for every frame: the same rim, the same light, each theme bringing its own materials, so the rest can follow',
    ],
  },
  {
    id: 'chronicle-table',
    date: '2026-10-09',
    title: 'The chronicle table',
    intro:
      'A chronicle is now played at a table that fills the screen: your character on the left, the story in the middle, the dice and everyone’s rolls on the right.',
    media: [],
    items: [
      'Turns: players take turns in the order they joined; with the Storyteller bot, each turn has a timer that glows as it runs out',
      'Your character at hand: Health and Willpower worked out from the rules, Hunger, Rage or Desperation, and the full sheet a click away',
      'The roll log shows each die as the official dice art for what it rolled',
      'Six table themes: anyone can dress the table in any of the six scenes',
      'Each act of a story has its own place behind the table',
      'Checks before special rolls: a roll that uses the blood or a Gift waits for its Rouse or Rage check',
      'Leaving: pause a game you’re playing alone, or leave a shared one and keep your character',
    ],
  },
  {
    id: 'dice',
    date: '2026-10-08',
    title: 'Dice you can throw',
    intro:
      'The dice are real 3D dice now: true ten-sided shapes with the official symbols, thrown into a tray made for each game, where they bounce, knock into each other and stay where they land.',
    media: [{ kind: 'video', src: '/landing/dice-all.mp4', poster: '/landing/dice-all.webp', alt: 'Dice thrown into the three games’ trays: a walnut tray, a stone trough and an ammo crate' }],
    items: [
      'A tray for each game: walnut for Vampire, a stone trough on slate for Werewolf, an ammo crate lined with canvas for Hunter',
      'Every die rolls until it stops',
      'Menus that grow out of their button, and themes that crossfade instead of flashing',
      'A cropper for portraits you upload',
    ],
  },
  {
    id: 'table-and-tools',
    date: '2026-10-07',
    title: 'Play, chronicles and guided creation',
    intro:
      'Everything you do with a character after making one arrived together: playing them, rolling for them, levelling them up, and bringing them to a chronicle with friends.',
    media: [
      { kind: 'video', src: '/landing/guided-vampire.mp4', poster: '/landing/guided-vampire.webp', alt: 'Guided creation, step by step, for a vampire' },
      {
        kind: 'gallery',
        columns: 2,
        items: [
          { src: '/changelog/play.webp', label: 'Play mode', width: 1440, height: 900 },
          { src: '/changelog/lore.webp', label: 'A loresheet', width: 1440, height: 900 },
        ],
      },
    ],
    items: [
      'Play mode: take damage, spend Willpower, mark Stains, and roll straight from the sheet',
      'Experience: a log of what you spent, with the costs worked out where the rules are clear',
      'Friends and chronicles: invite friends, play with a Storyteller or the Storyteller bot, with live dice and shared notes',
      'Guided creation: build a character step by step, with the rules keeping count; or fill in the classic sheet',
      'Loresheets: your own write-ups of places, characters and people in your chronicle',
      'Tooltips that explain the rules in plain words, and a printable sheet',
    ],
  },
  {
    id: 'accounts',
    date: '2026-10-07',
    title: 'Accounts, and characters that stay',
    intro: 'Elysium has accounts. Log in with email, Google or Discord, and your characters are saved as you type.',
    media: [desk('/changelog/login.webp', 'The log-in page: email, Google and Discord, beside a character standing in her scene'), desk('/changelog/sheet.webp', 'A starter character’s sheet')],
    items: [
      'Nine starter characters: every new account gets three for each game, with full sheets and backstories',
      'Autosave: no save button, nothing lost',
      'Your own portraits: upload a picture for any character',
    ],
  },
  {
    id: 'rebuild',
    date: '2026-10-06',
    title: 'Three games, six themes',
    intro:
      'The rebuild starts here. Elysium was a Vampire app; it’s now a vault for three World of Darkness games, Vampire: The Masquerade, Werewolf: The Apocalypse and Hunter: The Reckoning, each with its own sheet, its own dice and two scenes to play in.',
    media: [
      {
        kind: 'gallery',
        columns: 3,
        items: [
          { src: '/changelog/theme-masquerade.webp', label: 'Masquerade', width: 1440, height: 900 },
          { src: '/changelog/theme-neon.webp', label: 'Neon Nights', width: 1440, height: 900 },
          { src: '/changelog/theme-forest.webp', label: 'Moonlit forest', width: 1440, height: 900 },
          { src: '/changelog/theme-cave.webp', label: 'The cave', width: 1440, height: 900 },
          { src: '/changelog/theme-hideout.webp', label: 'The hideout', width: 1440, height: 900 },
          { src: '/changelog/theme-city.webp', label: 'The city', width: 1440, height: 900 },
        ],
      },
    ],
    items: [
      'Official art: the World of Darkness illustrations, symbols and logos from the Dark Pack',
      'All sixteen clans, with their official symbols',
      'Under the hood: the latest Next.js, React and Tailwind',
    ],
    outro: 'Elysium is free, and it stays free.',
  },
  {
    id: '2024',
    date: '2024-06-20',
    title: 'Where it started',
    intro:
      'The first Elysium, built in the spring of 2024: a vault for Vampire: The Masquerade characters, with a landing page, an overview of finished characters and drafts, character cards, and the full V5 sheet to fill in.',
    media: [
      {
        kind: 'gallery',
        columns: 2,
        items: [
          { src: '/changelog/2024-landing.webp', label: 'The landing page', width: 1600, height: 660 },
          { src: '/changelog/2024-overview.webp', label: 'The overview', width: 1600, height: 886 },
          { src: '/changelog/2024-characters.webp', label: 'Characters', width: 1600, height: 886 },
          { src: '/changelog/2024-sheet.webp', label: 'The character sheet', width: 1600, height: 886 },
        ],
      },
    ],
    outro: 'It’s kept as it was, on its own branch.',
  },
];
