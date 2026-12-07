# Elysium — CLAUDE.md

## Project Overview

**Elysium** is a free, cross-game character vault for the World of Darkness 5th editions: **Vampire: The Masquerade**, **Werewolf: The Apocalypse** and **Hunter: The Reckoning**. Players keep character sheets and loresheets, play at the table (damage, dice, XP), and run chronicles with friends, led by a Storyteller or the Storyteller bot. Each game has its own themed dashboard with two scenes.

- Developer: Krisztian Nemeth — https://krisnemeth.dev
- Repo: `krisnemeth/elysium`
- Dev branch: `main` (the multi-game World of Darkness vault). Feature work happens on branches; the user approves merges into `main`.
- `legacy`: a frozen backup of the original 2023/24 Vampire-only app (as of 2026-10-07, after the Next 16 / Tailwind 4 / Node 24 upgrades). Never delete, rewrite or merge into it; it's protected on GitHub against deletion and force-pushes.
- Roadmap and status: `plans/feature-roadmap.md` (also `plans/storyteller-engine.md`, `plans/dark-pack-compliance.md`).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack) + React 19 |
| Language | TypeScript 5.9 (strict) |
| Styling | Tailwind CSS 4 (CSS-first config in `app/globals.css`; per-game themes in `app/games.css`) |
| Database, auth, storage, realtime | **Supabase** (`@supabase/ssr`, migrations in `supabase/migrations/`, CLI linked to project "Elysium") |
| 3D dice | three.js via React Three Fiber (`app/ui/dice3d/`) |
| Icons | react-icons (game-icons `Gi*` for navigation, Material `Md*` for UI) |
| SVG components | @svgr/webpack via `turbopack.rules` |
| Linting | ESLint 9 flat config (`eslint.config.mjs`) |
| Hosting | Vercel (Node 24) |

---

## Directory Structure (main parts)

```
app/
├── (landing)/                # The landing (the cover at /)
├── login/, signup/, auth/    # Accounts (Supabase Auth)
├── vault/
│   ├── (overview)/           # Neutral ground: page, new/ (choose a game), loresheets/, settings/, friends/
│   ├── [game]/               # Each game's dashboard (sidebar layout, data-game theme)
│   │   ├── characters/       # Coterie / Pack / Cell, + [id] view, edit, play
│   │   ├── new/              # Guided or Classic character (new/guided, new/classic)
│   │   ├── loresheets/       # Loresheets list and editor
│   │   ├── dice/, settings/, friends/
│   ├── chronicles/           # Chronicles (own layout; to be reworked)
│   └── print/[id]/           # Printable A4 sheet
├── media/portraits/          # Serves private portrait uploads
├── lib/                      # actions/, data/, supabase/, sheets/, creation/, xp/, play/, dice/, storyteller/, starters/
└── ui/                       # kit/, sheets/, play/, dice/, dice3d/, game/, dashboard/, chronicles/, guided/, loresheets/, social/, characters/
supabase/migrations/          # Schema, RLS, RPCs (pushed with `supabase db push`)
scripts/build-starters.mts    # Validates starter characters, writes their migration
plans/                        # Roadmap and design notes
```

---

## Routes

| Path | Purpose |
|---|---|
| `/` | The landing: the cover, a character picker across the three games |
| `/login`, `/signup`, `/auth/*` | Accounts |
| `/changelog` | What's new, a post per step of the rebuild back to the 2024 app (`app/lib/changelog.ts`, pictures in `public/changelog/`); linked from the landing's footer |
| `/vault` (+ `/new`, `/loresheets`, `/settings`, `/friends`) | The overview: greeting, a card per game that unfolds its characters, drafts and loresheets; choose a game for a new character; all loresheets, tagged by game; Settings; Friends |
| `/vault/[game]` | Redirects to its Coterie/Pack/Cell (next.config.mjs); the old per-game homes (`app/ui/game/<game>/Overview.tsx`) are kept, unlinked, for now (see them at `/capture/<game>/overview`) |
| `/vault/[game]/characters` (+ `/[id]`, `/[id]/edit`, `/[id]/play`) | Coterie/Pack/Cell, sheet view, editor, play mode |
| `/vault/[game]/new` (+ `/guided`, `/classic`) | New character |
| `/vault/loresheets` (+ `/[id]`, `?game=`) | Loresheets from all three games; the games' old loresheet, Settings and Friends addresses redirect here and to the overview's (next.config.mjs) |
| `/vault/[game]/dice` | Dice roller |
| `/lab/neutral` | Dev-only: the neutral pages with sample data and live controls for the neutral look |
| `/vault/chronicles` (+ `/[id]`, `/[id]/characters/[characterId]`) | Chronicles, a Storyteller's read-only view of players' sheets |
| `/vault/print/[id]` | Printable sheet, opened from a character's sheet |
| `/concept`, `/concept/dashboard/*` | Editorial "case files" prototype (kept for reference) |
| `/dashboard/*` | Redirects to `/vault/vampire/*` |

---

## Domain

5th edition rules for all three games:
- **Vampire:** clans (incl. Ministry, Salubri, Caitiff, Thin-blood), Disciplines, predator types, Hunger, Humanity and Stains, Blood Potency, Bane.
- **Werewolf:** tribes, auspices, breed, Renown, Gifts and Rites, Rage, Harano, Hauglosk, patron spirit.
- **Hunter:** creeds, Drives, Edges and Perks, Desperation, Danger, Despair.
- Shared: Attributes, Skills with specialties, Health/Willpower (Superficial and Aggravated damage), advantages and flaws, convictions and touchstones, XP.
- **Loresheets** here are the player's own write-ups of a location, a player character or an NPC (not the rulebook mechanic).

---

## Environment Variables

```env
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
```

Supabase is only called on the server (Server Components, Server Actions, `proxy.ts`), so these have no `NEXT_PUBLIC_` prefix; Vercel won't save a Sensitive variable with that prefix. `app/lib/supabase/env.ts` also accepts the `NEXT_PUBLIC_` names. Locally they're in `.env.local`; on Vercel, under the project's environment variables (Production, Preview, Development). No secret / service-role key is used.

---

## Design System

- **Themes = game × scene**: each game has two scenes (dark/light on `<html data-theme>`), chosen from the **Themes** item in the sidebar. See "Games, themes and routes".
- **Fonts**: Cormorant (display) and Josefin Sans (body); Werewolf uses Cinzel; Hunter uses Special Elite + Courier Prime.
- **Surfaces**: `panel` from `app/ui/kit/styles.ts` (glass panels), `.frame` for each theme's border, `bone`/`ink`/`accent` colour tokens.
- **Ornament** lives on frames and edges only, never over reading areas or portraits; Settings → Simple frames turns it down (`data-frames='simple'`).
- **Motion**: easing tokens in `globals.css`; theme switches crossfade (View Transitions); menus use the "island" pattern (`app/ui/kit/Island.tsx`); everything respects `prefers-reduced-motion`.
- **Custom breakpoint**: `3xl` at 1600px (`--breakpoint-3xl` in `@theme`).

---

## Next.js 16 Notes

Migrated from Next.js 14 → 16.3.8 / React 19 (2026-10-06); on 16.4.3 since 2026-10-28 and 16.4.6 since 2026-11-30 (security fixes). Things that differ from older Next.js knowledge:

- **Turbopack is the default** for `next dev` and `next build`. Don't add a `webpack()` function to `next.config.mjs` — a custom webpack config makes `next build` fail. Loaders go in `turbopack.rules`.
- **`next lint` is removed.** `npm run lint` runs `eslint .` with the flat config. Stay on ESLint 9: `eslint-plugin-react` (pulled in by `eslint-config-next`) crashes on ESLint 10.
- **`middleware.ts` is now `proxy.ts`** (Node.js runtime only).
- **Request APIs are async-only**: `await params`, `await searchParams`, `await cookies()`, `await headers()`.
- `next build` no longer runs lint and no longer prints per-route bundle sizes.
- Bundled, version-matched docs live in `node_modules/next/dist/docs/` — check them before writing Next.js code.

## Landing Pages

- `/` (`app/(landing)/page.tsx` and `layout.tsx`, components and `landing.css` in `app/ui/landing/`): "the cover". Six cut-out characters, one per theme, turned with the game logos and the rail at the foot (`CoverPicker.tsx`, `Rail.tsx`, data in `covers.ts`), each in its scene with WebGL weather (`Atmosphere.tsx`) and the shared scene pieces (`app/ui/game/SceneBits.tsx`). Then one-screen sections (`GamesSection.tsx`, `Screens.tsx`: Games, Inside, Creation, Vault, Themes, Dice, Chronicles, the last call and the footer) in the chosen cover's colours; the navbar links each. Clips in `public/landing/` are recorded from the dev-only `/capture/[game]/[view]` route and play on hover (on touch screens, while on screen), one at a time; the Dice section is two columns with one clip of all three rollers (`dice-all.mp4`). Design history: `plans/landing-concept.md`. `/concept/landing` redirects here.
- **Page colour and phone chrome:** `--page-bg` is the page's own colour (html/body background in `globals.css`); phones paint their status bar and toolbar with it (Safari from the background; `app/ui/ThemeColor.tsx` keeps `<meta name="theme-color">` in step for the rest). Each game × mode sets it to its ink (`app/games.css`), the landing to the chosen cover's tint sunk into black (`CoverPicker.tsx`). On an iPhone nothing a page paints reaches the status bar at rest, so on touch screens the cover fades into that colour at its edges; fixed bars are offset from the edges, not padded to them. Measurements and the recipe: `plans/ios-safari-edges.md`.
- **Public pages are dark only** (landing, login/signup/auth, 404), and so are neutral ground and the chronicle table: no theme switch in the site navbar; `DARK_ONLY_PATHS` in `app/lib/theme.ts` handles first loads and `app/ui/ForceDark.tsx` in-app navigation, without touching the player's saved theme (which everything else past login uses).
- `/changelog` (`app/(landing)/changelog/page.tsx`): the landing's fonts, navbar and footer, laid out after Lull's changelog (date beside each post, newest first). Posts are data in `app/lib/changelog.ts` (`image`, `gallery`, `phones`, `video` media); add one for each step worth telling players about. Pictures are captured from `/capture` and `/lab/neutral` with sample data (never real accounts) and saved as webp in `public/changelog/`; the 2024 ones are cropped from screenshots of the old app.
- `/concept`: experimental editorial redesign, kept for reference.
- Scroll-driven effects use CSS `animation-timeline` in `globals.css`, with a static fallback and `prefers-reduced-motion` respected.

## App UI (dashboard)

- **Navigation by area:** public pages (landing, login, signup, auth) have the top navbar (`app/ui/navbar.tsx` → `SiteIsland.tsx`). Neutral ground (`app/vault/(overview)/`: overview, new character, loresheets, Settings, Friends; `app/ui/neutral/NeutralShell.tsx`; the 404 stands on `NeutralGround` too; login, signup and the auth pages are in the landing's world instead: `app/ui/auth/AuthShell.tsx` puts the last-chosen cover's scene, character and weather behind the form, in the landing's fonts (`app/ui/landing/fonts.ts`)) has no navbar and a plain sidebar (logo, Overview, Loresheets, Chronicles marked Soon, Settings, Friends with a request count, Log out), with one fixed look that isn't selectable and no game's theme; dark only without touching the saved theme (`DARK_ONLY_PATHS`). The games are in `app/ui/dashboard/AppShell.tsx`: ambient backdrop + `sidenav.tsx` with the full sidebar (no tab bar: phones use the drawer). Both sidebars are `app/ui/dashboard/Drawer.tsx`: fixed with a mouse and 1024px up (the `desk:` variant), otherwise a drawer from the right, full-width on phones and sidebar-width on tablets, behind the Island backdrop (`undesk:`), swiped away to the right with the finger. Below desk it's compact (40px rows; Settings, Friends and Log out as `AccountTiles` at the foot) so it fits a phone without scrolling. The top bar below desk is `app/ui/dashboard/TopBar.tsx` (0.5rem from the edges, 56px, the theme's frame slimmed by `.frame-bar` in `app/games.css`, and a band of `--page-bg` fading out behind it); `Ambience` fades each scene into `--page-bg` at its top and foot on touch screens. Chronicles is marked Soon in every sidebar while it's reworked; its pages still work, for open tables and shared links. `/vault/[game]/*` uses AppShell through its layout, chronicle pages through `app/ui/social/SocialShell.tsx`. Focus screens stay outside it: the chronicle table (its `GameBar`) and the printable sheet.
- Chronicle pages wear the last game you were in (`RememberGame.tsx` sets the `elysium-game` cookie, `app/lib/current-game.ts` reads it), Vampire until then; chronicle invitations and shared sheets wear the chronicle's game.
- Shared kit in `app/ui/kit/`: `styles.ts` (panel, field classes, and the one definition of the buttons, after the landing's: dark glass with `rounded-lg`, `buttonPrimary`/`buttonPrimarySmall` glowing in the accent and `buttonGhost`/`buttonGhostSmall` outlined in bone; don't hand-style a button), `PageHeader`, `Stagger` (cascading entrance), `DotRating` (V5 dot/box ratings, keyboard slider). Themes: `app/ui/dashboard/ThemePicker.tsx` (sidebar, grows in place; also in the phone menu); every switch goes through `switchTheme` in `app/lib/theme-switch.ts` (View Transition crossfade). Theme script: `app/lib/theme.ts`. Island menus: `app/ui/kit/Island.tsx`.
- Character sheets: one `Sheet` object (`app/lib/sheets/types.ts`) held by `app/ui/sheets/CharacterEditor.tsx`, which autosaves it (900 ms debounce) through the server actions in `app/lib/actions/characters.ts`. Sections (`app/ui/sheets/sections/`) read and write it via `useSheet()` / `useSheetFields()` from `SheetContext.tsx`; per-game section lists are in `game-sheets.tsx`. Inputs are in `fields.tsx`.
- Characters live in Supabase (`public.characters`, RLS: owner only); reads go through `app/lib/data/characters.ts`. New accounts get copies of the 9 starters (`app/lib/starters/`, validated and turned into a migration by `node scripts/build-starters.mts <file>`).
- Saving: `app/ui/sheets/useCharacterSave.ts` (autosave hook) and `SaveStatus.tsx`, shared by the editor and play mode.
- Play mode: `app/vault/[game]/characters/[id]/play` → `app/ui/play/PlaySheet.tsx` (tracks in `app/ui/play/tracks.tsx`). Damage rules are pure functions in `app/lib/play/damage.ts`; play state lives on the sheet (`damage`, `stains`, `despair`). `DiceRoller` is uncontrolled on the dice page and bound to the sheet in play mode (`pool`, `special`, `danger`, `despair`, `onWillpowerReroll`).
- XP: `sheet.xp` entries; costs and the in-clan Discipline table in `app/lib/xp/costs.ts`; UI in `app/ui/sheets/sections/experience.tsx`. Only costs we're sure of are priced; anything else takes a player-entered cost.
- The overview's page (`app/ui/overview/OverviewPage.tsx`), sized to fit a desktop screen: greeting with the display name, the landing's buttons (`app/ui/landing/buttons.css`), a card per game (`GameCard.tsx`: the whole card opens the game's Coterie/Pack/Cell, and its count unfolds its characters; its figure, like the landing's games cards, is a random one from the figures library on each visit, three different people, picked on the server by `app/lib/random-figures.ts`), drafts and loresheets from all games, each with its count (`OverviewShelves.tsx`). A game opens on its Coterie/Pack/Cell (the game switcher, the overview's cards and the landing link there), whose header carries the game's greeting. It's one list for every game (`app/ui/characters/Roster.tsx`, `CharacterRow` `roomy`: head-and-shoulders portrait, name, faction, a line of the summary); the full picture is kept for the character's page. `.character-card` in `app/games.css` gives the Cell's list and Hunter's sheet hero a manila edge. Preview without an account: `/capture/<game>/roster`. The sheet's picture is drawn by `app/ui/characters/PortraitArt.tsx` (used by `PortraitBanner`). The sheet's hero slides to the next or previous character, in the list's order (`HeroSwipe.tsx`): it sits on a track with its neighbours (`HeroGhost` in `CharacterSheetView.tsx`, drawn exactly like the hero with inert stand-in buttons, so nothing moves when the page lands) just off either side. A finger or two-finger trackpad swipe drags the track (taking the trackpad swipe also keeps the browser from reading it as Back/Forward); past the threshold it slides on and opens that character, otherwise it springs back; past the first or last it doesn't move. The arrow keys outside fields and `HeroPager` at its foot (dots under the buttons on phones, arrows and a count from md up; nothing over the picture) slide it the same way; reduced motion switches without sliding. The page is replaced, so Back returns to the list. Try it without an account at `/capture/<game>/sheet?i=1&edit=1`. The hero and the section stepper share one touch gesture, `app/lib/use-swipe.ts`.
- Character art: the starters, samples and each game's default figure use the full-figure cut-outs (`public/art/vault/`, `public/art/cover-*`), which are transparent and tall: crop them with `object-top` on a backing colour. The picker (`app/lib/portrait-library.ts`) offers those and 254 more generated figures for any game, unsorted on purpose (one Elysium tab with a filter by description, then the official Dark Pack art). The figures live in the public Supabase Storage bucket `figures` (declared in `supabase/config.toml`, uploaded with `supabase storage cp`), listed in `app/lib/portrait-figures.ts` as `/figures/<file>`, which `next.config.mjs` rewrites to the bucket. A cut-out picked on a sheet is used as it is (`choosePortrait`: no cropper, no upload) so it can stand in a setting; Dark Pack art and uploads go through the cropper (`public/portraits/dark-pack/`, each file numbered after its source in `brand-assets/`). The older 2024 images in `public/` root and `public/portraits/` stay only for rows not yet migrated and `/concept`.
- Settings behind portraits: a cut-out figure (`isCutout`: `/art/vault/`, `/art/cover-`, `/figures/`) can stand in a location on its sheet's banner, chosen by the owner from the banner (`app/ui/characters/PortraitBanner.tsx`, "None" is null and the default). The list and per-picture `dim` are `app/lib/backdrops.ts`, saved in `characters.backdrop` (migration `…_character_backdrop.sql`) by `setBackdrop`; `SettingBackdrop.tsx` grades the art through the current theme (grey, dimmed, the theme's `--accent-deep` as its hue, edges into `--ink`), so any setting fits any scene. Uploads and the Dark Pack art fill their frame and get no setting. Tuned in `/lab/backdrops` (dev only).
- Portraits: uploads go to the private `portraits` bucket at `<user>/<character>/<uuid>.webp` (policies in the migration limit each user to their own folder) and are served by `app/media/portraits/[...path]/route.ts` with the user's session. `app/ui/characters/PortraitPicker.tsx` crops to 3:4 and resizes to 900×1200 in the browser first; `setPortrait`/`removePortrait` are in `app/lib/actions/characters.ts`. Uploaded portraits render with `unoptimized` (see `Character.image`).
- Social (Group 3): `/vault/[game]/friends`, `/vault/chronicles`, `/vault/chronicles/[id]`. Tables `friendships`, `chronicles`, `chronicle_members`, `chronicle_rolls`, `chronicle_notes` (migration `…_friends_and_chronicles.sql`); cross-table checks go through security-definer helpers (`is_chronicle_member`, `chronicle_role`, `storyteller_can_read`, `in_same_chronicle`) and lookups of other users through RPCs (`send_friend_request`, `create_chronicle`, `invite_to_chronicle`, `chronicle_party`, `cast_vote`, `call_vote`). Data in `app/lib/data/social.ts`, actions in `app/lib/actions/social.ts`, UI in `app/ui/social/` and `app/ui/chronicles/`.
- Chronicle table (`/vault/chronicles/[id]`, `app/ui/chronicles/TableShell.tsx` + `table.tsx`): a self-contained game mode with no site navbar. From lg up it fills the screen (`p-2`, no page scroll): two wide full-height sidebars (18rem, 22rem from xl): the character on the left (`PlayTable`: the faction's official mark, the name and the clan wordmark (the portrait is on the turn card), Health and Willpower from the rules (`app/lib/sheets/derived.ts`: Stamina + 3, Composure + Resolve) and the game's Hunger/Rage/Desperation, autosaved; the full sheet opens editable in a dialog, `SheetDialog.tsx`, on the same sheet state), the dice (`app/ui/play/PoolRoller.tsx`, shared with play mode) and the roll log on the right (each die shown as the official dice art for its result: `public/dice/faces/`, exported from the asset pack, picked by `dieImage` in `app/lib/dice/faces.ts`). Between them: the game's own bar (`GameBar.tsx`: the chronicle's name, its kind and storyteller ("Bot" or a name), the theme island and the way out; container queries keep the title first), the story/notes/party tabs (on darker glass, `.story-panel`) with the vote pinned under them, and the turn tracker. Below lg one column shows at a time (Character · Table · Dice tabs). The `short:` variant (max-height 860px) slims things for short laptops.
- Table skins: the game bar's theme island offers all six scenes for the table (`app/lib/table-skin.ts`, `TableSkin.tsx`, cookie `elysium-table-skin`, default the chronicle's game in dark). `[data-skin='<game>-<mode>']` on the table's `<main>` sets only accent, ink and bone, and frames the two sidebars (`.skin-frame`, added to each frame rule's selector list in `app/games.css`); the chronicle's game keeps its fonts and dice. The game bar itself is unframed.
- Backdrop: each act of a bot story has its own location (official Dark Pack art in `public/acts/`: hook, dig, twist, clash, after), crossfading when the act changes (`ActBackdrop.tsx`); `.chronicle-table` in `app/games.css` lightens the panels' glass so it shows through.
- Leaving: playing alone, "Pause and exit" saves and leaves (turns never time out alone). With others, "Leave the game" asks in a dialog; `leave_chronicle` sets the member's status to `left` (keeping their character; a creator hands the chronicle to the next member). Only a re-invite brings them back (`guard_rejoin` trigger), with the same character. Migration `…_leave_and_rejoin.sql`.
- Turns (`app/ui/chronicles/turns.tsx`, table `chronicle_turns`, RPCs `pass_turn`/`give_turn`, migration `…_chronicle_turns.sql`): joined players with a character take turns in join order; the current card rises. A Storyteller (person) gives the turn by clicking a card. With the bot and two or more players, turns start by themselves, last `seconds` (default 120) with a fuse that glows in the last 20 s, and any open page passes an expired turn on; the server's clock decides. Only the turn holder can roll in bot chronicles (`useRollLock`). Seats update live (`chronicle_members` is in the Realtime publication).
- Characters RLS lets Storytellers read players' sheets, so `getCharacters`/`getCharacter` filter by owner; use `getSharedCharacter` only for the chronicle view.
- Live updates: `app/lib/supabase/browser.ts` `subscribe()` loads the session and calls `realtime.setAuth` before joining (otherwise RLS sends nothing). The server passes the URL and publishable key down.
- Storyteller bot: `app/lib/storyteller/` (content tables + seeded generator). **Dark Pack: all bot text must be original writing; no quotes or paraphrase of books, no canon named characters.** Read `plans/dark-pack-compliance.md` before adding content.
- Group 4: `/vault/[game]/new` offers Guided (`/new/guided`) or Classic (`/new/classic`); loresheets are created from the Loresheets page (one "New loresheet" menu). Guided creation: `app/ui/guided/GuidedCreation.tsx` (client-only via `GuidedLoader`, draft in sessionStorage) on the rules in `app/lib/creation/rules.ts` (keep the numbers in step with `scripts/build-starters.mts`). Loresheets: `public.loresheets`, `app/lib/loresheets.ts` (field specs), editor `app/ui/loresheets/LoresheetEditor.tsx`. Preferences: `profiles.preferences` → `PreferencesProvider` in `app/vault/[game]/layout.tsx`; tooltips via `app/ui/sheets/Explain.tsx` + `app/lib/sheets/glossary.ts` (our own wording, Dark Pack). Printable sheet: `/vault/print/[id]`.
- Don't run Prettier on this repo: there's no config, and its defaults rewrite the house style (single JSX quotes, long lines).
- Sample data (landing and `/concept` only): `app/lib/sample-characters.ts`; clan → official symbol/name logo: `app/lib/clans.ts`.
- Dice roller: `/vault/[game]/dice` (`app/ui/dice/DiceRoller.tsx`) on the rules in `app/lib/dice/rules.ts`. Includes rouse/Rage checks and Willpower rerolls. A roll marked as using the blood (Vampire) or a Gift/shift (Werewolf) stays locked until its check is made; ordinary rolls need none. A failed rouse adds a Hunger die, a failed Rage check removes a Rage die (W5). Nothing around the tray moves during a roll: messages (ready, rolling, the result, "rouse first", "not your turn") share one fixed-height slot, and the actions are always present, enabled or disabled (check, Willpower reroll, reset, Roll); reset clears the roll, the check and the difficulty and sets the pool back up (`onReset`). `compact` (the chronicle table's dice column) is one column with no panel of its own, small steppers three to a row, a portrait tray (`DiceScene` `portrait`) that grows to fill the column, and no history; `locked` disables Roll with a reason.
- Phones (`plans/mobile.md`): a character's page opens on its hero, the identity card filling the screen from under the top bar to the browser's toolbar (`100svh`): a top row with a back button (no text back link on phones) and the portrait's menu (`PortraitMenu` in `PortraitPicker.tsx`, an image icon; both `iconButtonGlass`), the portrait fading out under the name, the summary, then Edit, Play and a "…" menu with Delete under the thumb (menus: `app/ui/kit/MenuButton.tsx`). Long sheets show one section at a time (`SheetSections` in `app/ui/sheets/SheetNav.tsx`: children marked `data-section`; a sticky stepper, previous / the section's name and position / next, the name opening a grid of every section, plus a sideways swipe, all switching in place with no slide; each section at least fills the screen under the stuck stepper, so switching never moves the page; tablets and up keep the long page with jump tabs), and play mode is Condition | Roll tabs. Features kept to larger screens wrap in `app/ui/kit/LargerScreen.tsx` (the chronicle table, below 768px). The capture route also has `sheet`, `play`, `lore` and `roster` views (a starter, no account) for checking these.
- Tap targets on touch screens (`plans/mobile.md`): controls keep their drawn size; the `tap` utility in `globals.css` gives a positioned element an invisible hit area on coarse pointers (`--tap-w`/`--tap-h`, default 40px), set to the smallest value that works: at least 24px, up to the neighbours, never past them. Prefer spacing over enlarging. Check with `node scripts/mobile-check.mts --list` against the dev server.
- Haptics: `app/lib/haptics.ts` (`navigator.vibrate` on Android; on iOS 18+ only a finger landing on a native switch or its label ticks, never a switch flipped from code (tested, `/lab/haptics`), so `touchTicks` slips a label for a hidden switch into the control being touched and the tap lands on it) and one listener in `app/ui/Haptics.tsx`, so every control answers without its own code; `data-haptic='<kind>'` or `'off'` overrides it, and moments with no tap call `haptic()` (dice landing, failed save or login, your turn). Off per device in Settings. It also makes iOS honour `:active`.
- Neutral ground's look: `app/ui/neutral/neutral.css` (the chosen `--n-*` values: the city at night with some of its colour, film grain, hairline panels, candle (`#e8b86a`) as its own accent); `/lab/neutral` tries others live (its Grey preset is the earlier all-greyscale look). Elements name their game with `data-tint`: at rest their marks, icons and logos carry the game's colour in part and each game card a wash of it; hover, focus or a press brings it up fully.
- Motion keyframes and easing tokens (`--ease-spring`, `--ease-out-expo`) are in `globals.css`; all motion is disabled under `prefers-reduced-motion`.

## Games, themes and routes

Elysium is a cross-game vault for Vampire: The Masquerade, Werewolf: The Apocalypse and Hunter: The Reckoning (5th editions).

| Route | What |
|---|---|
| `/` | The landing: the cover, a character picker across the three games |
| `/vault` | The overview, across all three games |
| `/vault/new` | Choose a game before creating a character |
| `/vault/[game]` (+ `/characters`, `/new`, `/dice`) | Each game's pages; the bare address redirects to `/characters` |
| `/concept`, `/concept/dashboard/*` | Editorial "case files" prototype (kept for reference) |
| `/dashboard/*` | Redirects to `/vault/vampire/*` (next.config.mjs) |

- **Themes = game × mode.** `app/vault/[game]/layout.tsx` sets `data-game` on a wrapper; the mode is `<html data-theme>` (toggle). `app/games.css` holds per-game tokens, fonts (Werewolf: Cinzel; Hunter: Special Elite + Courier Prime), the `.frame` borders (gothic, neon, paper & tape; Werewolf's two and the hideout are rendered, see "Rendered frames") and ambient keyframes. Vampire uses the root tokens. Each game has one colour (`color` in `app/lib/games.ts`, as on the landing): Vampire red, Werewolf moonlit green, Hunter amber. Text on a solid accent uses `text-on-accent`, as Werewolf's green needs dark text. Hunter's second scene is the city (wet harbour streets at night, flyers taped to a dark board); every scene is dark.
- **Rendered frames (edge studio, in progress):** `scripts/edge-studio/` renders theme frames once with three.js in headless Chrome (`node scripts/edge-studio/render.mts <skin>`; needs Google Chrome) from CC0 ambientCG materials (downloaded into the git-ignored `.cache/`) into `public/frames/<skin>/` (`rim.webp`, a 9-slice border; corner pieces `top-left`/`top-right`/`bottom-left`/`bottom-right` whose long ornaments keep to the 32px side gutter (border + padding); `top`/`bottom`, a short tiled fringe that ends before the content). Every theme shares one scene (`studio.js`: the same rim profile and width, the light at the panel's middle) and supplies its material, light colour and ornaments (`themes/<skin>.js`). In `app/games.css` one block of rules draws them (`--frame-rim`, `--frame-top`, `--frame-bottom`); ornament strips only on tall frames (`.frame-tall`, the chronicle's `.skin-frame`). Shared building blocks in `studio.js`: `rim` (with `band` for a second material along its inner edge, e.g. moss), `mound`, `spike`, `limb` (a tapering gnarled branch/root), `atlasLeaves` (leaves cut from a CC0 leaf atlas), `bracket` (bracket fungus) and `mushroom`. So far: the cave (`werewolf-light`: Rock020, stalactites and stalagmites) the hideout (`hunter-dark`, a basement ops base: the rim is a worn steel pipe (Metal021, with a thin clear coat for sheen) bending round each corner, built in the theme rather than by `rim`, with rust (Metal022) only in patches round the clamps, joints and lower bends; a valve with its handwheel and a flange, an ammo can, spent shotgun shells, strap clamps; lit by one directional light from the upper right, where the backdrop's lamp hangs, plus a small room environment with the lamp in it for reflections, instead of the shared rig) and Moonlit forest (`werewolf-dark`: Bark014 grown over with Moss002, branches and roots thick with ivy from LeafSet017, bracket fungi and mushrooms).
- **Ambience:** `app/ui/game/Ambience.tsx`, one backdrop + looping element per game and mode. The hideout's backdrop is the cell's basement den from the asset pack (`public/art/htr-den.webp`, Locations64, mirrored) in a box that keeps its proportions, placed so its lamp hangs at the top right, clear of the headings; overlays sit on the art: the lamp's glow and light cone (`bulb-buzz`), a cigarette's smoke curling up into it (`smoke-rise` through the SVG filter `#smoke-curl`).
- **Navigation:** `app/ui/navbar.tsx` → `app/ui/SiteIsland.tsx` (public pages: links on the right, phone menu, section dots; no theme switch) and `app/ui/dashboard/sidenav.tsx` (in a game: game switcher, Overview, Coterie/Pack/Cell, Loresheets, Dice, Chronicles marked Soon, Themes, Settings, Friends, Log out); the theme frame comes from `.frame`.
- **Game config:** `app/lib/games.ts` (names, logos, nouns, mode names). Factions: `app/lib/factions.ts`. Sheets per game: `app/ui/sheets/game-sheets.tsx` (sections in `app/ui/sheets/sections/`).
- **Dice:** rules for all three games in `app/lib/dice/rules.ts` (tested cases in git history: Hunger, Rage/Brutal, Desperation/Overreach/Despair). `app/ui/dice/DiceRoller.tsx` takes `game`. 3D dice: `app/ui/dice3d/` (React Three Fiber + three.js): `d10.ts` builds a true pentagonal trapezohedron and per-game face textures from the official glyphs in `public/dice/glyphs/`; `DiceScene.tsx` throws them into a per-game tray (`Tray.tsx`, procedural textures in `tray-look.ts`: walnut, stone and slate, ammo crate and canvas), lit by one warm lamp. `throw.ts` simulates each throw up front (floor, walls, dice knocking each other, friction, rolling spin), each die until it stops (capped by `MAX_THROW_SECONDS`), and the scene reports the end through `onSettled`; dice stay where they fall, and the rolled value is reached by offsetting each die's orientation once (`landing`), not by steering it. Before a roll the dice wait in rows. `timing.ts` is shared with the roller. Dice-set limits (pool and special dice per game) are `DICE_SET` in `app/lib/dice/rules.ts`. Symbols are vector SVGs placed by `GLYPH_BOX` (measured from the official dice art) and colours are sampled from it (`DICE_STYLES`). Faces glow a little (emissive map) so colours read true; the studio environment's strength is `scene.environmentIntensity` (three.js ignores a material's `envMapIntensity` when lighting comes from `scene.environment`). The `react-hooks/immutability` lint rule is disabled in that file because R3F mutates three.js objects in the render loop.
- Werewolf tribe/auspice glyphs: `public/werewolf/*.png` (used as CSS masks). Sample portraits: `public/portraits/`.

## Licensing (Dark Pack)

Elysium uses World of Darkness IP under the [Dark Pack Agreement](https://www.paradoxinteractive.com/games/world-of-darkness/community/dark-pack-agreement). Requirements:
- Show the verbatim copyright notice, a "not official World of Darkness material" notice, and the Dark Pack logo. All three live in `app/lib/dark-pack.ts` and are rendered in the landing page's footer; don't paraphrase the notice.
- The rights holder named in the notice is Paradox Interactive AB. White Wolf is Paradox's World of Darkness brand, not a separate rights holder.
- Character generators/apps must stay free: no in-app purchases, paywalls or other monetised transactions. Donations (Patreon, ko-fi) are allowed.
- The official asset pack is linked from the agreement page under "Download free materials". It's extracted (git-ignored, ~490 MB) in `brand-assets/`: VtM clan/sect/discipline/dice symbols and logos, plus ~300 official illustrations (characters, antagonists, locations, scenes). See `brand-assets/README.md`.

## Official SVGs

`app/ui/svgs/official/` holds 57 SVGs generated from the official EPS/AI artwork: 16 clan symbols (incl. Ministry, Salubri, Caitiff, Thin-blood), 14 clan name logos, Camarilla/Anarch/Sabbat symbols and names, 12 discipline badges, 6 dice symbols, the ankh and V5 logos. Import named components from `@/app/ui/svgs/official` (e.g. `ClanBrujah`, `ClanNameBrujah`, `DisciplineAuspex`, `DiceMessyCritical`).
- Shapes use `currentColor`, so style them with `text-*`. White inner details use `var(--knockout, #fff)`; set `--knockout` (e.g. to the background colour) to recolour or "cut out" those details.
- Regenerate with `scripts/convert-brand-svgs.sh` (needs `brew install ghostscript poppler`). Each file's ids are prefixed so inline SVGs don't share clip-path ids; `next.config.mjs` disables svgr's `cleanupIds` to keep them.
- The older hand-sourced SVGs in `app/ui/svgs/` are still used by the dashboard; prefer the official set for new work.

## Tailwind 4 Notes

Migrated from Tailwind 3 → 4 (2026-10-06); the UI was verified layout-identical to v3 on every route. There is no `tailwind.config.ts` — theme customisation lives in `@theme` in `app/globals.css`.

- Use v4 names: `shadow-xs` (was `shadow-sm`), `rounded-xs` (was `rounded-sm`), `outline-hidden` (was `outline-none`), `bg-linear-to-*` (was `bg-gradient-to-*`), `grow`/`shrink`.
- Opacity uses the slash syntax: `bg-black/80`, never `bg-opacity-*` (removed).
- Bare `border` now defaults to `currentColor` — always pair it with a colour (e.g. `border-slate-300/50`).
- Any spacing number is now valid (`h-68`, `w-100`…). In v3 these were silently ignored, so double-check intent before adding them.
- `globals.css` restores two v3 defaults in `@layer base`: pointer cursor on buttons and gray-400 placeholders.
- `hover:` only applies on devices that support hover (no sticky hover on touch).

Remaining `npm audit` advisories are a `braces` DoS inside `eslint-config-next`'s lint-time glob dependency. No patched `braces` exists yet, so there is nothing to override; it never ships to users. Re-check when bumping `eslint-config-next`.

---

## Development Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run lint     # ESLint check
```

---

## Notes for AI Assistants

- All new code should be TypeScript with strict types.
- Prefer **Server Components** by default; only add `'use client'` when interactivity is needed.
- Prefer **Server Actions** over API routes for mutations.
- Never expose a Supabase secret/service-role key to the client; the app only uses the publishable key, server-side.
- Use the theme tokens (`bg-ink`, `text-bone`, `accent`, `panel`, `.frame`) rather than fixed colours, so every game and scene works.
- The character sheets stay faithful to the official sheets' structure — don't simplify the fields.
- `clsx` is installed; use it for conditional class names.
- Game text and generated content must follow `plans/dark-pack-compliance.md` (original wording, no quoted book text).
- Don't run Prettier (see above). Check work with `npx tsc --noEmit`, `npm run lint` and `npm run build`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
