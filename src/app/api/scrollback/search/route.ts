import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Brand-name suggestions for the open Scrollback search. Page names only, no figures.
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 60);
  if (q.length < 3) return NextResponse.json({ names: [] });
  const like = q.replace(/[\\%_]/g, (m) => `\\${m}`);
  const rows = await prisma.$queryRaw<{ pageName: string }[]>`
    select "pageName" from "AdLibraryBrand"
    where platform = 'meta' and "pageName" ilike ${`%${like}%`}
    order by ("pageName" ilike ${`${like}%`}) desc, "totalReach" desc
    limit 30`;
  // Local pages ("ICA Maxi Köping", "ICA Maxi Gävle") fold into their shared two-word stem ("ICA Maxi").
  const stem = (n: string) => n.trim().split(/\s+/).slice(0, 2).join(' ');
  const seen = new Map<string, number>();
  for (const r of rows) seen.set(stem(r.pageName).toLowerCase(), (seen.get(stem(r.pageName).toLowerCase()) ?? 0) + 1);
  const folded = rows.map((r) => (seen.get(stem(r.pageName).toLowerCase())! > 1 ? stem(r.pageName) : r.pageName.trim()));
  const names = [...new Map(folded.map((n) => [n.toLowerCase(), n])).values()].slice(0, 8);
  return NextResponse.json({ names }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
}
