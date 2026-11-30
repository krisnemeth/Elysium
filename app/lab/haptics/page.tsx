import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import HapticsProbe from './HapticsProbe';

export const metadata: Metadata = { title: 'Haptics probe', robots: { index: false } };

// Development only: tries each way of reaching an iPhone's haptics, to find which one this phone answers.
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <HapticsProbe />;
}
