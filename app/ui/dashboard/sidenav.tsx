import Link from 'next/link';
import { FaPowerOff } from 'react-icons/fa';
import { Elysium1 } from '@/app/ui/svgs';
import ThemePicker from '@/app/ui/dashboard/ThemePicker';
import { Drawer, DrawerProvider } from '@/app/ui/dashboard/Drawer';
import TopBar from '@/app/ui/dashboard/TopBar';
import { signOut } from '@/app/lib/actions/auth';
import { AccountTiles, SideNavLinks, GameSwitcher } from '@/app/ui/dashboard/nav-links';
import { panel } from '@/app/ui/kit/styles';
import { GAMES, type Game } from '@/app/lib/games';

export function LogOut({ compact = false }: { compact?: boolean }) {
  return (
    <form action={signOut}>
      <button
        className={`flex items-center gap-3 rounded-xl text-sm text-bone/60 transition-colors duration-300 hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          compact ? 'p-2' : 'w-full px-4 py-3 hover:bg-bone/[0.04]'
        }`}
      >
        <FaPowerOff aria-hidden className='size-4' />
        <span className={compact ? 'sr-only' : ''}>Log out</span>
      </button>
    </form>
  );
}

// The same navigation for every game; each game and mode gives it a different frame (.frame).
export default function SideNav({ game }: { game: Game }) {
  const { Logo } = GAMES[game];
  return (
    <DrawerProvider>
      {/* The sidebar: fixed on desktop, a drawer from the right on phones and tablets. */}
      <Drawer label='Game menu' className={`group/side frame frame-tall p-4 desk:inset-y-4 desk:left-4 desk:w-60 ${panel}`}>
        <Link
          href='/vault'
          aria-label='Overview'
          className='flex h-10 items-center self-start rounded-md pl-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent desk:mt-2 desk:h-auto desk:self-center desk:pl-0'
        >
          <Elysium1 aria-hidden className='h-auto w-24 text-bone/90 drop-shadow-[0_0_0.6rem_var(--accent)] desk:w-32' />
        </Link>

        <div className='mt-4 mb-3 desk:my-6'>
          <GameSwitcher game={game} />
        </div>

        {/* Scrolls inside the sidebar if needed; the sidebar itself must not clip, or the frame's corner ornaments (drawn outside its edge) get cut off. */}
        <nav aria-label='Dashboard' className='flex min-h-0 grow flex-col overflow-y-auto'>
          <SideNavLinks game={game} />
          <div aria-hidden className='mx-4 my-1.5 border-t border-bone/10 desk:my-2' />
          <SideNavLinks game={game} group='chronicles' />
          {/* The logo shrinks to fit, and steps aside while Themes is open. */}
          <div className='flex min-h-0 grow items-center justify-center overflow-hidden px-2 group-has-[[data-themes=open]]/side:invisible undesk:hidden'>
            <Logo aria-label={GAMES[game].title} role='img' className='h-auto max-h-full w-full max-w-40 text-bone/40' />
          </div>
          <ThemePicker game={game} />
          <div aria-hidden className='mx-4 my-2 border-t border-bone/10 undesk:hidden' />
          <div className='undesk:hidden'>
            <SideNavLinks game={game} group='account' />
          </div>
        </nav>
        <div className='mt-1 undesk:hidden'>
          <LogOut />
        </div>
        {/* Phones and tablets: Settings, Friends and Log out side by side at the foot. */}
        <AccountTiles />
      </Drawer>

      {/* Phones and tablets: the top bar with the drawer's button. */}
      <TopBar href='/vault' label='Overview' framed />
    </DrawerProvider>
  );
}
