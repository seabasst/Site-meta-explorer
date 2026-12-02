import { ImageResponse } from 'next/og';
import { prisma } from '@/lib/prisma';

export const alt = 'Scrollback 2026';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Brand name only: this image is public, the numbers stay behind the terms gate.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await prisma.genomeRecap.findUnique({ where: { year_slug: { year: 2026, slug } }, select: { name: true } });
  const name = r?.name ?? 'Ditt märke';
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: 72, background: '#1235e2', color: '#ffffff', position: 'relative' }}>
      <div style={{ position: 'absolute', right: -140, top: -140, width: 460, height: 460, borderRadius: 999, background: '#d4ff3f' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34 }}>
        <div style={{ width: 34, height: 34, borderRadius: 11, background: '#d4ff3f' }} />
        <span style={{ fontWeight: 700 }}>scrollback</span>
        <span style={{ color: 'rgba(255,255,255,.7)' }}>2026</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: name.length > 16 ? 84 : 120, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>{name}</div>
        <div style={{ fontSize: 44, color: '#d4ff3f', marginTop: 24 }}>Ditt år i annonser</div>
      </div>
    </div>,
    size,
  );
}
