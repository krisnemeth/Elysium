'use client';

import { useEffect, useRef } from 'react';

// A looping clip that only loads and plays while it's on screen. With reduced motion it stays on its poster, with controls to play it.
export default function ChangelogVideo({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.controls = true;
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <video ref={video} src={src} poster={poster} aria-label={alt} muted loop playsInline preload='none' className='aspect-[16/10] w-full rounded-xl border border-bone/10 bg-black object-cover' />;
}
