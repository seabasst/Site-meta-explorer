// Load year recaps into GenomeRecap (served at /<year>/<slug>).
//
//   set -a && . ../../../.env.local && set +a
//   node scripts/genome-recap-load.mjs 2026 data/genome-2026/recaps.json
//
// recaps.json = [{slug, name, data}] from data/genome-2026/build_recaps.py. Upserts by (year, slug) and
// never deletes, so a brand dropped from the list keeps its old page until removed by hand.
// The table is created here, additive and idempotent, mirroring the GenomeRecap model; don't
// `prisma db push` the shared DB (it holds tables from unmerged branches that push would drop).
import fs from 'node:fs';
import pg from 'pg';

const [year, file] = process.argv.slice(2);
if (!/^\d{4}$/.test(year ?? '') || !file) throw new Error('usage: genome-recap-load.mjs <year> <recaps.json>');
const recaps = JSON.parse(fs.readFileSync(file, 'utf8'));

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`CREATE TABLE IF NOT EXISTS "GenomeRecap" (
  "year" INTEGER NOT NULL, "slug" TEXT NOT NULL, "name" TEXT NOT NULL, "data" JSONB NOT NULL,
  "builtAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("year", "slug"))`);
for (const r of recaps) {
  await db.query(
    `INSERT INTO "GenomeRecap" ("year", "slug", "name", "data") VALUES ($1, $2, $3, $4)
     ON CONFLICT ("year", "slug") DO UPDATE SET "name" = $3, "data" = $4, "builtAt" = CURRENT_TIMESTAMP`,
    [Number(year), r.slug, r.name, r.data]);
}
await db.end();
console.log(`GenomeRecap ${year}: ${recaps.length} brands`);
