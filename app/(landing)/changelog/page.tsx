import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ChangelogVideo from '@/app/ui/changelog/ChangelogVideo';
import Footer from '@/app/ui/landing/Footer';
import Navbar from '@/app/ui/navbar';
import { CHANGELOG, type ChangelogMedia } from '@/app/lib/changelog';

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'What’s new in Elysium, step by step, since the rebuild began.',
};

const formatDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const frame = 'rounded-xl border border-bone/10 bg-black';
const caption = 'mt-2 text-xs text-bone/50';

function Media({ media }: { media: ChangelogMedia }) {
  switch (media.kind) {
    case 'video':
      return <ChangelogVideo src={media.src} poster={media.poster} alt={media.alt} />;
    case 'image':
      return <Image src={media.src} alt={media.alt} width={media.width} height={media.height} sizes='(min-width: 768px) 46rem, 100vw' className={`w-full ${frame}`} />;
    case 'gallery':
      return (
        <ul className={`grid gap-3 ${media.columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {media.items.map((item) => (
            <li key={item.src}>
              <Image src={item.src} alt={item.label} width={item.width} height={item.height} sizes={media.columns === 2 ? '(min-width: 768px) 23rem, 100vw' : '(min-width: 768px) 15rem, 45vw'} className={`w-full ${frame}`} />
              <p className={caption}>{item.label}</p>
            </li>
          ))}
        </ul>
      );
    case 'phones':
      return (
        <ul className={`grid gap-3 ${media.items.length === 1 ? 'max-w-60' : 'grid-cols-3'}`}>
          {media.items.map((item) => (
            <li key={item.src}>
              <Image src={item.src} alt={item.label} width={600} height={1298} sizes='(min-width: 768px) 15rem, 33vw' className={`w-full ${frame} rounded-2xl`} />
              <p className={caption}>{item.label}</p>
            </li>
          ))}
        </ul>
      );
  }
}

/*
  The changelog: each step of the rebuild, newest first, back to the 2024 app it
  started from (app/lib/changelog.ts). In the landing's world: its fonts, its
  navbar and footer, dark only. Each post's date stays beside it as it scrolls by.
*/
export default function Changelog() {
  return (
    <>
      <Navbar />
      <main id='main' className='mx-auto max-w-[60rem] px-5 pt-32 pb-28 md:px-6 md:pt-40'>
        <header className='mb-16 border-b border-bone/10 pb-12'>
          <p className='lc-eyebrow'>Changelog</p>
          <h1 className='lc-display mt-4 text-[3.25rem] leading-none tracking-[-0.02em] sm:text-[4rem]'>What’s new in Elysium.</h1>
          <p className='mt-6 max-w-[38rem] leading-relaxed text-bone/70'>
            Every step since the rebuild began, newest first, back to{' '}
            <a href='#2024' className='underline underline-offset-4 hover:text-bone'>
              where it started
            </a>
            .
          </p>
        </header>

        <ol className='flex flex-col gap-20'>
          {CHANGELOG.map((post) => (
            <li key={post.id} id={post.id} className='grid scroll-mt-28 gap-6 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-10'>
              <div className='md:sticky md:top-28 md:self-start'>
                <Link href={`#${post.id}`} className='text-sm text-bone/50 transition-colors hover:text-bone'>
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                </Link>
              </div>

              <article>
                <h2 className='lc-display text-[2.25rem] leading-[1.05] tracking-[-0.01em]'>{post.title}</h2>
                <p className='mt-3 max-w-[38rem] leading-relaxed text-bone/70'>{post.intro}</p>
                {post.media.length > 0 && (
                  <div className='mt-6 flex flex-col gap-4'>
                    {post.media.map((media, i) => (
                      <Media key={i} media={media} />
                    ))}
                  </div>
                )}
                {post.items && (
                  <ul className='mt-6 flex max-w-[38rem] flex-col gap-2 text-[0.9375rem] leading-relaxed text-bone/70'>
                    {post.items.map((item) => {
                      const cut = item.indexOf(': ');
                      const [name, rest] = cut > 0 ? [item.slice(0, cut), item.slice(cut + 2)] : [null, item];
                      return (
                        <li key={item} className='flex gap-3'>
                          <span aria-hidden className='mt-[0.6em] size-1.5 shrink-0 rounded-full bg-bone/30' />
                          <span>
                            {name && <strong className='font-semibold text-bone'>{name}: </strong>}
                            {rest}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {post.outro && <p className='mt-5 max-w-[38rem] text-[0.9375rem] leading-relaxed text-bone/70'>{post.outro}</p>}
              </article>
            </li>
          ))}
        </ol>
      </main>
      <Footer />
    </>
  );
}
