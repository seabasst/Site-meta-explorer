import type { Metadata } from 'next';
import { GeoStory } from './story';

export const metadata: Metadata = {
  title: 'GEO Scrollback 2026 · Blomsterlandet i AI',
  description: 'Så ofta Google AI valde Blomsterlandet som källa 2026. En GEO Scrollback från Genome by KiriMedia.',
};

export default function GeoScrollback() {
  return <GeoStory />;
}
