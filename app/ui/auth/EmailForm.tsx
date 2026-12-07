'use client';

import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { signIn, signUp, type AuthState } from '@/app/lib/actions/auth';
import { haptic } from '@/app/lib/haptics';
import { buttonPrimary } from '@/app/ui/kit/styles';

const input =
  'w-full rounded-xl border border-bone/15 bg-bone/[0.04] px-4 py-2.5 text-bone md:py-3 placeholder:text-bone/30 transition-[border-color,box-shadow] duration-300 hover:border-bone/30 focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_25%,transparent)] focus:outline-none';
const label = 'mb-1.5 block text-[0.7rem] tracking-[0.2em] text-bone/55 uppercase';

export default function EmailForm({ mode, next }: { mode: 'login' | 'signup'; next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === 'login' ? signIn : signUp, {});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (state.error) haptic('error');
  }, [state]);

  return (
    <form action={action} className='flex grow flex-col gap-3 md:grow-0 md:gap-4'>
      {next && <input type='hidden' name='next' value={next} />}
      {mode === 'signup' && (
        <div>
          <label htmlFor='display_name' className={label}>Name <span className='normal-case tracking-normal text-bone/35'>(optional)</span></label>
          <input id='display_name' name='display_name' autoComplete='nickname' className={input} placeholder='What should we call you?' />
        </div>
      )}
      <div>
        <label htmlFor='email' className={label}>Email</label>
        {/* `username`, not `email`: it pairs this field with the password for password managers. `email` only offers the browser's address details. */}
        <input id='email' name='email' type='email' required autoComplete='username' defaultValue={state.email} className={input} />
      </div>
      <div>
        <label htmlFor='password' className={label}>Password</label>
        <div className='relative'>
          <input
            id='password'
            name='password'
            type={showPassword ? 'text' : 'password'}
            required
            minLength={mode === 'signup' ? 8 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder={mode === 'signup' ? 'At least 8 characters' : undefined}
            className={`${input} pr-12`}
          />
          <button
            type='button'
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            aria-controls='password'
            className='absolute inset-y-0 right-1 my-auto grid size-10 place-items-center rounded-lg text-bone/50 transition-colors hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent'
          >
            {showPassword ? <MdVisibilityOff aria-hidden className='size-5' /> : <MdVisibility aria-hidden className='size-5' />}
          </button>
        </div>
      </div>

      {/* On phones this grows, keeping the button and link at the card's foot, under the thumb. */}
      <p aria-live='polite' className='min-h-5 grow text-sm text-accent md:grow-0'>{state.error}</p>

      <button
        disabled={pending}
        className={`${buttonPrimary} py-3 md:py-3.5`}
      >
        {pending ? 'One moment…' : mode === 'login' ? 'Log in' : 'Create account'}
      </button>

      <p className='text-center text-sm text-bone/60'>
        {mode === 'login' ? (
          <>New here? <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : '/signup'} className='tap relative [--tap-h:32px] text-bone underline underline-offset-4 hover:text-accent'>Create an account</Link></>
        ) : (
          <>Already have one? <Link href='/login' className='tap relative [--tap-h:32px] text-bone underline underline-offset-4 hover:text-accent'>Log in</Link></>
        )}
      </p>
    </form>
  );
}
