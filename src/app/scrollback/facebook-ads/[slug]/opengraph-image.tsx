import { ImageResponse } from 'next/og';
import { prisma } from '@/lib/prisma';

export const alt = 'Scrollback 2026';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Brand name only: this image is public, the numbers stay behind the terms gate. Genome's paper, rose and ghost.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await prisma.genomeRecap.findUnique({ where: { year_slug: { year: 2026, slug } }, select: { name: true } });
  const name = r?.name ?? 'Ditt märke';
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: 72, background: '#FAF9F7', color: '#1c1917', position: 'relative',
      backgroundImage: 'radial-gradient(60% 70% at 50% 0%, #ffe4e6 0%, rgba(250,249,247,0) 70%)' }}>
      <svg viewBox="0 0 64 72" width={250} height={281} style={{ position: 'absolute', right: 90, top: 150, transform: 'rotate(-8deg)' }}>
        <path fill="#1c1917" d="M32 3C16.5 3 5 14.6 5 30v35.5c0 2.2 2.5 3.4 4.2 2l6.3-5 6.4 5a3 3 0 0 0 3.7 0l6.4-5 6.4 5a3 3 0 0 0 3.7 0l6.4-5 6.3 5c1.7 1.4 4.2.2 4.2-2V30C59 14.6 47.5 3 32 3Z" />
        <ellipse cx="23" cy="30" rx="4.5" ry="6" fill="#FAF9F7" />
        <ellipse cx="41" cy="30" rx="4.5" ry="6" fill="#FAF9F7" />
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34 }}>
        <div style={{ width: 34, height: 34, borderRadius: 11, background: '#e11d48' }} />
        <span style={{ fontWeight: 700, letterSpacing: -1 }}>genome</span>
        <span style={{ color: '#a8a29e' }}>Scrollback 2026</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 760 }}>
        <div style={{ fontSize: name.length > 16 ? 84 : 116, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{name}</div>
        <div style={{ fontSize: 44, color: '#e11d48', marginTop: 24 }}>Ditt år i annonser</div>
      </div>
    </div>,
    size,
  );
}
