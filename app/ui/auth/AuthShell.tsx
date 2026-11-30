import Image from 'next/image';
import { cookies } from 'next/headers';
import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import Navbar from '@/app/ui/navbar';
import { SECTIONS } from '@/app/ui/landing/sections';
import { COVER_COOKIE, COVERS, coverIndex, pageColor } from '@/app/ui/landing/covers';
import { LANDING_FONTS } from '@/app/ui/landing/fonts';
import SceneWeather from '@/app/ui/landing/SceneWeather';
import '@/app/ui/landing/buttons.css';
import '@/app/ui/landing/landing.css';

/*
  Login, sign-up and the other account screens, in the landing's world: the
  cover last chosen there (or one at random) fills the page, its scene washed
  in its colour with its weather, its character standing faint at one side,
  and the form on the landing's dark glass, in its type and its light. On
  touch screens the scene fades into the page's colour at the top and foot,
  as the cover does (plans/ios-safari-edges.md).
*/
// The cover last chosen on the landing; a first visit gets one at random, a new one each request.
function chooseCover(remembered: string | undefined) {
  return remembered ? coverIndex(remembered) : Math.floor(Math.random() * COVERS.length);
}

export default async function AuthShell({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  const index = chooseCover((await cookies()).get(COVER_COOKIE)?.value);
  const cover = COVERS[index];

  return (
    <div data-game='wod' className={`lc ${LANDING_FONTS} isolate min-h-svh bg-(--page-bg)! text-bone`}>
      {/* The page's colour and the scene's light from the first paint, as on the landing. */}
      <style>{`:root{--page-bg:${pageColor(cover.tint)};--lc-scene-glow:${cover.glow};--lc-scene-tint:${cover.tint}}`}</style>
      <Navbar sections={SECTIONS.map((s) => ({ ...s, href: `/${s.href}` }))} />

      <div aria-hidden className='fixed inset-0 -z-10 overflow-hidden'>
        <div className='absolute -inset-[4%]'>
          <Image
            src={cover.scene.src}
            alt=''
            fill
            sizes='108vw'
            style={{ objectPosition: cover.scene.position }}
            className={clsx('object-cover brightness-[.55] saturate-[.75]', cover.scene.flip && '-scale-x-100')}
          />
        </div>
        <div
          style={{ '--tint': cover.tint } as CSSProperties}
          className='lc-grain absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,color-mix(in_oklab,var(--tint)_40%,transparent),color-mix(in_oklab,var(--tint)_22%,rgb(10_8_9/.55))_45%,var(--lc-ink)_92%)]'
        />
        {/* The character: faint behind the form on phones; from laptops up at the right edge of the navbar's width, where the form may overlap it. */}
        <div className='absolute inset-y-0 inset-x-2 md:inset-x-4'>
          <div className='relative mx-auto h-full max-w-6xl'>
            <div
              style={{ aspectRatio: `${cover.width} / ${cover.height}` }}
              className='absolute right-[-18%] bottom-0 h-[86svh] opacity-30 mask-[linear-gradient(to_bottom,black_70%,transparent)] lg:right-0 lg:h-[92svh] lg:max-w-full lg:opacity-70'
            >
              <Image src={cover.src} alt='' fill sizes='(max-width: 1024px) 60vw, 40vw' className='object-contain object-bottom' />
            </div>
          </div>
        </div>
        {/* Touch screens: the scene meets the status bar and the toolbar in the page's colour. */}
        <div className='absolute inset-x-0 top-0 hidden h-32 bg-linear-to-b from-(--page-bg) from-15% to-transparent [@media(hover:none)]:block' />
        <div className='absolute inset-x-0 bottom-0 hidden h-40 bg-linear-to-t from-(--page-bg) from-10% to-transparent [@media(hover:none)]:block' />
      </div>

      {/* The scene's weather, behind the form (SceneWeather watches this box). */}
      <div aria-hidden className='pointer-events-none absolute inset-0 -z-[5]'>
        <SceneWeather initial={index} />
      </div>

      {/* The form keeps to the navbar's width (max-w-6xl, same side padding), at its left edge from laptops up. */}
      {/*
        Phones: the card fills the screen between the navbar and the browser's
        toolbar at its tallest (min-h-svh, the small viewport), tightened so a
        regular phone shows all of it; on a taller phone it stretches, and the
        form's main button and link stay at its foot (EmailForm).
      */}
      <main id='main' className='page-in relative flex min-h-svh flex-col px-3 pt-[calc(max(0.5rem,env(safe-area-inset-top))+4.5rem)] pb-3 md:px-4 md:pt-24 md:pb-10'>
        <div className='mx-auto flex w-full max-w-6xl grow flex-col md:my-auto md:grow-0'>
          <div className='flex w-full max-w-md grow flex-col self-center rounded-2xl border border-bone/10 bg-[#0a0809]/60 p-5 shadow-[0_2rem_4rem_-1.5rem_rgb(0_0_0/0.85)] backdrop-blur-xl md:grow-0 md:p-9 lg:self-start'>
            <h1 className='lc-display text-4xl leading-[1.05] text-balance md:text-5xl'>{title}</h1>
            {lead && <p className='mt-2 text-sm leading-relaxed text-pretty text-bone/70 md:mt-3 md:text-base'>{lead}</p>}
            <div className='mt-5 flex grow flex-col md:mt-7'>{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
