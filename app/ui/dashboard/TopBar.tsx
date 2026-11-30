import Link from 'next/link';
import clsx from 'clsx';
import { DrawerButton } from '@/app/ui/dashboard/Drawer';
import { panel } from '@/app/ui/kit/styles';
import { Elysium1 } from '@/app/ui/svgs';

/*
  The top bar on phones and tablets (below the desk layout): the wordmark and
  the drawer's button, the same size in every game and on neutral ground,
  0.5rem from the screen's edges like the landing's navbar. In a game it wears
  the theme's frame, slimmed for the bar (.frame-bar, app/games.css). Behind
  it, a band of the page's own colour fades out downwards, so what scrolls
  under the bar dissolves instead of showing round its edges, and blends
  into the phone's status bar (plans/ios-safari-edges.md). The band ends
  just under the bar and its shadow is slight, so neither darkens what
  sticks beneath it (the sheet's section stepper).
*/
export default function TopBar({ href, label, framed = false }: { href: string; label: string; framed?: boolean }) {
  return (
    <>
      <div
        aria-hidden
        className='pointer-events-none fixed inset-x-0 top-0 z-30 h-[calc(max(0.5rem,env(safe-area-inset-top))+4.25rem)] bg-linear-to-b from-(--page-bg) from-80% to-transparent desk:hidden'
      />
      <header className='fixed inset-x-0 top-[max(0.5rem,env(safe-area-inset-top))] z-40 px-2 desk:hidden'>
        <div className={clsx('flex h-14 items-center justify-between px-3', framed && 'frame frame-bar', panel, 'shadow-[0_0.5rem_1rem_-0.75rem_rgb(0_0_0/0.6)]!')}>
          <Link href={href} aria-label={label} className='tap relative [--tap-h:44px]'>
            <Elysium1 aria-hidden className='h-auto w-24 text-bone/90' />
          </Link>
          <DrawerButton />
        </div>
      </header>
    </>
  );
}
