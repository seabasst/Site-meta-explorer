import { prisma } from "@/lib/prisma";
import { ScrollbackNav } from "@/components/scrollback-nav";
import { ScrollbackDeck, type DeckData } from "./deck";
import Link from "next/link";

// Slow query of 4000+ ads; cache for 1h
export const revalidate = 3600;

const DEFAULT_PAGE_ID = "144873565563070"; // Desenio — richest Swedish dataset

async function getBrand(pageIdOrName: string | undefined) {
  if (!pageIdOrName) {
    return prisma.adLibraryBrand.findFirst({ where: { pageId: DEFAULT_PAGE_ID } });
  }
  return prisma.adLibraryBrand.findFirst({
    where: {
      OR: [
        { pageId: pageIdOrName },
        { pageName: { equals: pageIdOrName, mode: "insensitive" } },
        { pageName: { contains: pageIdOrName, mode: "insensitive" } },
      ],
    },
    orderBy: { ads: { _count: "desc" } },
  });
}

async function buildDeckData(brandId: string, brand: { pageName: string; country: string | null }): Promise<DeckData | null> {
  const [total, active, formatRaw, platformsRaw, dateRange, byDay, monthlyRaw, topAd, longestAd, reachAgg] = await Promise.all([
    prisma.adLibraryAd.count({ where: { brandId } }),
    prisma.adLibraryAd.count({ where: { brandId, isActive: true } }),
    prisma.adLibraryAd.groupBy({ by: ["displayFormat"], where: { brandId }, _count: true }),
    prisma.adLibraryAd.findMany({ where: { brandId }, select: { publisherPlatforms: true } }),
    prisma.adLibraryAd.aggregate({ where: { brandId, startDate: { not: null } }, _min: { startDate: true }, _max: { startDate: true } }),
    prisma.$queryRawUnsafe<{ day: string; n: bigint }[]>(
      `SELECT DATE("startDate")::text as day, COUNT(*) as n FROM "AdLibraryAd" WHERE "brandId" = $1 AND "startDate" IS NOT NULL GROUP BY day ORDER BY n DESC LIMIT 1`,
      brandId
    ),
    prisma.$queryRawUnsafe<{ m: string; n: bigint }[]>(
      `SELECT to_char("startDate", 'YYYY-MM') as m, COUNT(*) as n FROM "AdLibraryAd" WHERE "brandId" = $1 AND "startDate" >= NOW() - INTERVAL '24 months' GROUP BY m ORDER BY m`,
      brandId
    ),
    prisma.adLibraryAd.findFirst({
      where: { brandId, reachEstimate: { not: null } },
      orderBy: { reachEstimate: "desc" },
      select: { body: true, title: true, reachEstimate: true, displayFormat: true, startDate: true },
    }),
    prisma.adLibraryAd.findFirst({
      where: { brandId, adDurationDays: { gt: 0 } },
      orderBy: { adDurationDays: "desc" },
      select: { body: true, adDurationDays: true, startDate: true, displayFormat: true },
    }),
    prisma.adLibraryAd.aggregate({ where: { brandId }, _sum: { reachEstimate: true }, _avg: { adDurationDays: true } }),
  ]);

  if (total === 0 || !dateRange._min.startDate || !dateRange._max.startDate) return null;

  const formatMix = formatRaw
    .filter((f) => f.displayFormat)
    .map((f) => ({ format: f.displayFormat as string, count: f._count, pct: Math.round((f._count / total) * 100) }))
    .sort((a, b) => b.count - a.count);

  const pc: Record<string, number> = {};
  platformsRaw.forEach((a) => a.publisherPlatforms.forEach((pl) => { pc[pl] = (pc[pl] || 0) + 1; }));
  const platforms = Object.entries(pc)
    .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count);

  const monthly = monthlyRaw.map((r) => ({ month: r.m, count: Number(r.n) }));
  const busiestDay = byDay[0] ? { date: byDay[0].day, count: Number(byDay[0].n) } : null;

  return {
    brand: { pageName: brand.pageName, country: brand.country },
    totalAds: total,
    activeAds: active,
    firstDate: dateRange._min.startDate.toISOString(),
    lastDate: dateRange._max.startDate.toISOString(),
    formatMix,
    platforms,
    monthly,
    busiestDay,
    topAd: topAd
      ? {
          body: topAd.body,
          title: topAd.title,
          reach: topAd.reachEstimate,
          format: topAd.displayFormat,
          startDate: topAd.startDate?.toISOString() ?? null,
        }
      : null,
    longestAd: longestAd
      ? {
          body: longestAd.body,
          days: longestAd.adDurationDays,
          startDate: longestAd.startDate?.toISOString() ?? null,
          format: longestAd.displayFormat,
        }
      : null,
    totalReach: Number(reachAgg._sum.reachEstimate ?? 0),
    avgDuration: Number(reachAgg._avg.adDurationDays ?? 0),
  };
}

export default async function FacebookAdsScrollback({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const { brand: brandParam } = await searchParams;
  const brand = await getBrand(brandParam);

  if (!brand) {
    return (
      <>
        <ScrollbackNav />
        <EmptyState message={brandParam ? `Hittar ingen "${brandParam}" i Meta Ad Library.` : "Ingen brand i databasen än."} />
      </>
    );
  }

  const data = await buildDeckData(brand.id, brand);
  if (!data) {
    return (
      <>
        <ScrollbackNav />
        <EmptyState
          message={`${brand.pageName} finns i databasen men har inga annonser ingestade än. Kör scripts/ingest-one.ts för att dra in dem.`}
        />
      </>
    );
  }

  return (
    <>
      <ScrollbackNav />
      <ScrollbackDeck data={data} />
    </>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at 30% 20%, rgba(31, 92, 184, 0.25) 0%, transparent 55%), #0b1220",
        color: "#f4ecd8",
        padding: "7rem 24px 4rem",
        textAlign: "center",
        fontFamily: "'Inter', system-ui, sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div>
        <div style={{ fontSize: "0.72rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(244,236,216,0.5)", fontWeight: 600, marginBottom: "1.5rem" }}>
          Facebook Ads Scrollback
        </div>
        <h1 style={{ fontFamily: "'Fraunces', Georgia, serif", fontWeight: 300, fontSize: "clamp(2rem, 5vw, 3.5rem)", lineHeight: 1, margin: "0 0 1rem", maxWidth: "20ch" }}>
          Ingen data än.
        </h1>
        <p style={{ color: "rgba(244,236,216,0.72)", maxWidth: "48ch", margin: "0 auto 2rem" }}>{message}</p>
        <Link
          href="/scrollback"
          style={{
            display: "inline-block",
            padding: "0.9rem 1.6rem",
            border: "1px solid rgba(244,236,216,0.25)",
            borderRadius: 999,
            color: "#f4ecd8",
            textDecoration: "none",
            fontSize: "0.85rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          Tillbaka till hubben →
        </Link>
      </div>
    </main>
  );
}
