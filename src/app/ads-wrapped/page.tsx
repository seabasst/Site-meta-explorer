import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { Landing } from './landing';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Scrollback 2026 · Ditt år i annonser',
  description: 'Hur många annonser startade ni 2026, vilken dag var störst och vilken annons gick längst? Svenska D2C-märken på Meta, år för år.',
};

// Brand names only, no figures: this page is open, the recaps sit behind the terms gate.
export default async function Scrollback2026() {
  const brands = await prisma.genomeRecap.findMany({ where: { year: 2026 }, select: { slug: true, name: true }, orderBy: { name: 'asc' } });
  return <Landing brands={brands} />;
}
