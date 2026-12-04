import type { Metadata } from 'next';
import { Landing } from '@/app/scrollback/facebook-ads/landing';
import { GEO_BRANDS } from './brands';

export const metadata: Metadata = {
  title: 'GEO Scrollback 2026 · Ert år i AI',
  description: 'Så ofta Google AI valde svenska märken som källa 2026. Omnämnanden, share of voice och vinnarsidor.',
};

export default function GeoScrollback() {
  const brands = GEO_BRANDS.map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name, 'sv'));
  return <Landing brands={brands} copy={{
    base: '/geo-scrollback', tag: 'Scrollback 2026 · GEO', title: 'Ert år i AI.', product: 'GEO Scrollback',
    lead: <>Hur ofta Google AI valde er som källa, vem som kom närmast och vilka sidor AI litar på. Vi har räknat på
      {' '}{brands.length} svenska märken i Google AI Overviews, på svenska.</>,
    source: <>Källa: DataForSEO LLM Mentions, Google AI Overviews i Sverige på svenska. ChatGPT-data finns än så länge bara
      för USA på engelska.</>,
  }} />;
}
