import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { GEO_BRANDS } from '../brands';
import { GeoStory } from '../story';

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return GEO_BRANDS.find((b) => b.slug === slug); };

export const dynamicParams = false;
export const generateStaticParams = () => GEO_BRANDS.map(({ slug }) => ({ slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const b = await find(props);
  if (!b) return {};
  const title = `GEO Scrollback 2026 · ${b.name} i AI`;
  const description = `Så ofta Google AI valde ${b.name} som källa 2026. En GEO Scrollback från Genome by KiriMedia.`;
  return { title, description, openGraph: { title, description } };
}

export default async function GeoBrandPage(props: Props) {
  const b = await find(props);
  if (!b) notFound();
  return <GeoStory b={b} />;
}
