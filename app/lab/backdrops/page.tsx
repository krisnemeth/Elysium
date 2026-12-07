import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BackdropLab from './BackdropLab';

export const metadata: Metadata = { title: 'Backdrops lab', robots: { index: false } };

// Development only: a character in front of a setting, graded through each of the six scenes.
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <BackdropLab />;
}
