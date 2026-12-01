import { ImageResponse } from 'next/og';
import { prisma } from '@/lib/prisma';

export const alt = 'Genome 2026';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Brand name only: this image is public, the numbers stay behind the terms gate.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await prisma.genomeRecap.findUnique({ where: { year_slug: { year: 2026, slug } }, select: { name: true } });
  const name = r?.name ?? 'Ditt märke';
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: 72, background: '#141210', color: '#FAF9F7' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34 }}>
        <div style={{ width: 34, height: 34, borderRadius: 11, background: '#e11d48' }} />
        <span style={{ fontWeight: 700 }}>genome</span>
        <span style={{ color: '#a8a29e' }}>2026</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: name.length > 16 ? 84 : 120, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{name}</div>
        <div style={{ fontSize: 44, color: '#fb7185', marginTop: 24 }}>Ditt år i annonser</div>
      </div>
    </div>,
    size,
  );
}
