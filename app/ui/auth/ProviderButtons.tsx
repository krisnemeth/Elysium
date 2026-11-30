import { FaDiscord, FaGoogle } from 'react-icons/fa';
import { signInWithProvider } from '@/app/lib/actions/auth';

const btn =
  'flex w-full items-center justify-center gap-3 rounded-lg border border-bone/35 bg-black/35 px-4 py-2.5 text-sm font-semibold md:py-3 tracking-[0.02em] text-bone backdrop-blur-[10px] transition duration-300 hover:border-bone/75 hover:bg-bone/[0.07] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone';

export default function ProviderButtons({ next = '/vault' }: { next?: string }) {
  return (
    <div className='flex flex-col gap-2 md:gap-3'>
      <form action={signInWithProvider.bind(null, 'google', next)}>
        <button className={btn}>
          <FaGoogle aria-hidden className='size-4' /> Continue with Google
        </button>
      </form>
      <form action={signInWithProvider.bind(null, 'discord', next)}>
        <button className={btn}>
          <FaDiscord aria-hidden className='size-5' /> Continue with Discord
        </button>
      </form>
      <div className='my-2 flex items-center md:my-3 gap-3 text-xs tracking-[0.2em] text-bone/40 uppercase'>
        <span className='h-px grow bg-bone/15' /> or <span className='h-px grow bg-bone/15' />
      </div>
    </div>
  );
}
