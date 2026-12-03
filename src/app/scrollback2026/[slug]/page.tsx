import { cache } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { TermsGateScreen, termsAccepted } from '@/components/terms/terms-gated';
import { Story, type RecapData } from './story';

const where = (slug: string) => ({ year_slug: { year: 2026, slug } });
const getName = cache((slug: string) => prisma.genomeRecap.findUnique({ where: where(slug), select: { name: true } }));

type Props = { params: Promise<{ slug: string }> };

// No numbers in metadata or the share image: those reach people who never accepted the terms.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getName((await params).slug);
  if (!r) return {};
  const title = `${r.name} · Scrollback 2026`;
  const description = `Ditt år i annonser på Meta: ${r.name} jämfört med andra nordiska märken.`;
  return { title, description, openGraph: { title, description }, twitter: { card: 'summary_large_image', title, description } };
}

// Gate before the data is read at all: until the visitor accepts, only the brand name is loaded.
export default async function RecapPage({ params }: Props) {
  const { slug } = await params;
  if (!(await getName(slug))) notFound();
  if (!(await termsAccepted())) return <TermsGateScreen />;
  const r = await prisma.genomeRecap.findUnique({ where: where(slug), select: { name: true, data: true } });
  if (!r) notFound();
  return <Story name={r.name} slug={slug} d={r.data as RecapData} />;
}
