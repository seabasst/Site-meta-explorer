'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { metaAdUrl } from '@/lib/meta-ad-url';
import { Big, type Card, Contact, Count, Duel, Foot, Kicker, Line, numberOptions, num, pct, Quiz, StoryPlayer, Up } from '@/components/scrollback-story';

// The shape written by data/genome-2026/build_recaps.py into GenomeRecap.data.
type Ad = { id: string; page: string; start: string };
type Theme = 'bw' | 'singles' | 'offer' | 'xmas' | 'new' | 'other';
type Era = [Theme | 'quiet', number, number, number | null]; // label, first month, last month (1-11), theme share
type ProfileKey = keyof typeof PROFILES;
export type RecapData = {
  category: string; started: number; months: number[]; maxDay: [string, number]; launchDays: number;
  weekdays: number[]; eras: Era[]; themes: Record<Theme, number>;
  uniqueTexts: number; adsPerText: number | null; stopped: number; lifeMedian: number | null; le7: number | null;
  longest: Ad & { running: boolean; days: number }; top5: (Ad & { reach: number })[]; top10Share: number | null;
  seShare: number; novShare: number; languages: number; countriesReached: number;
  bw: { first: string; n: number; early: boolean } | null;
  window: [string, string]; days: number; peers: number; startedRank: number; catRank: number; catSize: number;
  uniqueTextsRank: number; topCountry: { cc: string; reach: number; rank: number; of: number } | null; bwBrands: number;
  profile: { key: ProfileKey; beaten: number };
  rival: { name: string; slug: string; sameCat: boolean; profile: ProfileKey; started: number; launchDays: number;
    uniqueTexts: number; lifeMedian: number | null } | null;
  medians: Record<'started' | 'launchDays' | 'uniqueTexts' | 'adsPerText' | 'lifeMedian' | 'le7' | 'seShare' | 'novShare'
    | 'top10Share' | 'languages' | 'countriesReached', number> & { bwFirst: string | null; favDay: number; themes: Record<Theme, number> };
};

const country = (cc: string) => { try { return new Intl.DisplayNames(['sv'], { type: 'region' }).of(cc) ?? cc; } catch { return cc; } };
const day = (iso: string, year = false) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('sv-SE',
  { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
const month = (m: number) => new Date(Date.UTC(2026, m - 1, 1)).toLocaleDateString('sv-SE', { month: 'long', timeZone: 'UTC' });
const months = (a: number, b: number) => a === b ? month(a) : `${month(a)} till ${month(b)}`;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const compact = (n: number) => n >= 1e6 ? `${(n / 1e6).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} milj.`
  : n >= 1e4 ? `${Math.round(n / 1e3)} 000` : num(n);
const WEEKDAY = ['måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag', 'söndag'];
// [label, in a sentence, colour in the era strip (on the ink card)]. Rose and paper are Genome's; emerald and amber are data-only.
const THEME: Record<Theme | 'quiet', [string, string, string]> = {
  bw: ['Black Week', 'Black Week', '#FAF9F7'], singles: ['Singles Day', 'Singles Day', '#fda4af'],
  offer: ['Rea', 'rea', '#e11d48'], xmas: ['Jul', 'jul', '#34d399'], new: ['Nyheter', 'nyheter', '#fbbf24'],
  other: ['Utan kampanjord', 'utan kampanjord', 'rgba(255,255,255,.2)'], quiet: ['Inga nya annonser', 'inga nya annonser', 'transparent'],
};

const PROFILES = {
  marathon: ['Maratonlöparen', (d: RecapData) => `Du lanserade nya annonser ${d.launchDays} av ${d.days} dagar. Medianen: ${Math.round(d.medians.launchDays)}.`],
  copier: ['Kopieringsmaskinen', (d: RecapData) => `Varje text kördes i snitt i ${num(d.adsPerText ?? 0)} annonser. Medianen: ${num(d.medians.adsPerText)}.`],
  longrunner: ['Långköraren', (d: RecapData) => `Dina stoppade annonser gick i median ${d.lifeMedian} dagar. Medianen bland märkena: ${Math.round(d.medians.lifeMedian)}.`],
  quickstop: ['Snabbstopparen', (d: RecapData) => `${pct(d.le7 ?? 0)} av dina stoppade annonser stängdes inom en vecka. Medianen: ${pct(d.medians.le7)}.`],
  globetrotter: ['Världsresenären', (d: RecapData) => `Bara ${pct(d.seShare)} av dina annonser nådde Sverige. Medianen: ${pct(d.medians.seShare)}.`],
  homeplayer: ['Hemmaspelaren', (d: RecapData) => `${pct(d.seShare)} av dina annonser nådde Sverige. Medianen: ${pct(d.medians.seShare)}.`],
  finisher: ['Slutspurtaren', (d: RecapData) => `${pct(d.novShare)} av årets annonser startade i november. Medianen: ${pct(d.medians.novShare)}.`],
  hitmaker: ['Hitjägaren', (d: RecapData) => `Dina 10 % största annonser stod för ${pct(d.top10Share ?? 0)} av räckvidden. Medianen: ${pct(d.medians.top10Share)}.`],
} as const;

const AdLink = ({ ad, i }: { ad: Ad; i: number }) => (
  <Up i={i}>
    <a href={metaAdUrl(ad.id)} target="_blank" rel="noopener noreferrer"
      className="mt-6 inline-flex items-center gap-2 rounded-full bg-current/10 px-4 py-2.5 text-[15px] font-semibold ring-1 ring-current/25 transition hover:ring-current/60">
      Se annonsen i Meta Ad Library <ArrowUpRight size={16} />
    </a>
    <p className="mt-2 text-[13px] text-[var(--muted)]">Annons av {ad.page}</p>
  </Up>
);

// Vertical bars, the highlighted one in the accent colour; `colors` overrides per bar (the era strip).
function Bars({ values, letters, hi, colors, i = 3 }: { values: number[]; letters: string; hi?: number; colors?: string[]; i?: number }) {
  const max = Math.max(1, ...values);
  return (
    <Up i={i} className="mt-7">
      <div className="flex h-28 items-end gap-1.5" aria-hidden>
        {values.map((v, k) => (
          <div key={k} className="g-grow flex-1 rounded-t-[6px]"
            style={{ height: `${Math.max(3, (v / max) * 100)}%`, animationDelay: `${400 + k * 50}ms`,
              background: colors?.[k] ?? (k === hi ? 'var(--accent)' : 'currentColor'),
              opacity: colors || k === hi ? 1 : 0.22, outline: colors?.[k] === 'transparent' ? '1px dashed rgba(255,255,255,.3)' : undefined }} />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 text-center text-[11px] font-medium text-[var(--muted)]">
        {letters.split('').map((c, k) => <span key={k} className="flex-1">{c}</span>)}
      </div>
    </Up>
  );
}

// Horizontal share bars with the median as a tick.
function Shares({ rows, i = 3 }: { rows: [string, number, number][]; i?: number }) {
  const max = Math.max(0.01, ...rows.flatMap(([, v, m]) => [v, m]));
  return (
    <Up i={i} className="mt-6 space-y-3">
      {rows.map(([label, v, m], k) => (
        <div key={label}>
          <div className="flex justify-between text-[14px] font-semibold"><span>{label}</span><span>{pct(v)}</span></div>
          <div className="relative mt-1.5 h-2.5 rounded-full bg-current/15">
            <div className="g-wide h-full rounded-full bg-current" style={{ width: `${(v / max) * 100}%`, animationDelay: `${500 + k * 80}ms` }} />
            <div className="absolute -top-1 h-[18px] w-[3px] rounded-full bg-[var(--accent)]" style={{ left: `calc(${(m / max) * 100}% - 1.5px)` }} />
          </div>
        </div>
      ))}
    </Up>
  );
}

function cards(name: string, slug: string, d: RecapData, share: () => void, copied: boolean): Card[] {
  const m = d.medians;
  const out: Card[] = [];
  const fav = d.weekdays.indexOf(Math.max(...d.weekdays));
  const named = d.eras.filter((e) => e[0] !== 'other' && e[0] !== 'quiet');
  const longestEra = [...named].sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]) || (b[3] ?? 0) - (a[3] ?? 0))[0];
  const themeRows = (Object.keys(d.themes) as Theme[]).filter((t) => t !== 'other' && (d.themes[t] > 0 || m.themes[t] > 0))
    .sort((a, b) => d.themes[b] - d.themes[a]);
  const topTheme = themeRows.find((t) => d.themes[t] >= 0.05);

  out.push({ theme: 'ink', deco: 'ghost', label: 'Intro', body: <>
    <Kicker>Scrollback 2026</Kicker>
    <Line>Ditt annonsår är här,</Line>
    <Big i={1} base={92} text={name} />
    <Line i={2}>allt du gjorde på Meta, 1 januari till 30 november.</Line>
    <Foot>Jämfört med {d.peers} nordiska märken. Tryck för att fortsätta.</Foot>
  </> });

  // Guess before the volume reveal. The card waits for an answer; tapping beside the buttons skips it.
  const q = numberOptions(d.started);
  if (q.values.length >= 3) out.push({ theme: 'blush', label: 'Gissa', quiz: true, body: <>
    <Kicker>Gissa först</Kicker>
    <Big i={1} base={60} text="Hur många annonser startade du i år?" />
    <Quiz options={q.values.map(num)} answer={q.answer}
      feedback={(k) => k === q.answer ? 'Rätt. Du har koll.' : `Nej, det var ${q.values[k] < q.values[q.answer] ? 'fler' : 'färre'}.`} />
    <Foot>{d.started >= 100 ? 'Alternativen är avrundade. ' : ''}Det exakta antalet kommer på nästa kort.</Foot>
  </> });

  out.push({ theme: 'rose', deco: 'pills', label: 'Volym', body: <>
    <Kicker>Volym</Kicker>
    <Line>Du startade</Line>
    <Big i={1} base={112} text={num(d.started)}><Count to={d.started} /></Big>
    <Line i={2}>annonser i år. {d.startedRank === 1 ? `Flest av alla ${d.peers} märken.` : `Plats ${d.startedRank} av ${d.peers}.`} Medianen var {num(Math.round(m.started))}.</Line>
    {d.startedRank <= d.peers / 4 && <Up i={3}>
      <span className="mt-5 inline-block rounded-full bg-[var(--accent)] px-4 py-2 text-[15px] font-black text-rose-700">
        Topp {Math.ceil((100 * d.startedRank) / d.peers)} % av märkena
      </span>
    </Up>}
    {d.catSize > 1 && <Foot>Plats {d.catRank} av {d.catSize} inom {d.category}.</Foot>}
  </> });

  out.push({ theme: 'paper', deco: 'dots', label: 'Veckorytm', body: <>
    <Kicker>Din veckorytm</Kicker>
    <Line>Du lanserade helst på</Line>
    <Big i={1} base={96} text={`${WEEKDAY[fav]}ar`} />
    <Bars values={d.weekdays} letters="MTOTFLS" hi={fav} i={2} />
    <Line i={3}>Största dagen: {day(d.maxDay[0])}, med {num(d.maxDay[1])} nya annonser.</Line>
    <Foot>Vanligast bland märkena: {WEEKDAY[m.favDay]}. Du lanserade något nytt {d.launchDays} av {d.days} dagar, medianen {Math.round(m.launchDays)}.</Foot>
  </> });

  out.push({ theme: 'ink', label: 'Epoker', body: <>
    <Kicker>Dina epoker</Kicker>
    {longestEra ? <>
      <Big i={1} base={88} text={THEME[longestEra[0]][0]} />
      <Line i={2}>var din längsta epok, {months(longestEra[1], longestEra[2])}.</Line>
    </> : <>
      <Big i={1} base={72} text="Inga epoker" />
      <Line i={2}>Inget kampanjtema tog över någon månad.</Line>
    </>}
    <Bars values={d.months} letters="JFMAMJJASON" i={3}
      colors={d.months.map((_, k) => THEME[d.eras.find((e) => e[1] <= k + 1 && k + 1 <= e[2])?.[0] ?? 'other'][2])} />
    {named.length > 0 && <Up i={4} className="mt-5 space-y-1.5">
      {[...named].sort((a, b) => (b[2] - b[1]) - (a[2] - a[1])).slice(0, 4).sort((a, b) => a[1] - b[1]).map((e) => (
        <div key={e[1]} className="flex items-center gap-2.5 text-[15px]">
          <i className="h-3 w-3 shrink-0 rounded-full" style={{ background: THEME[e[0]][2] }} />
          <b className="whitespace-nowrap font-bold">{THEME[e[0]][0]}</b>
          <span className="text-[var(--muted)]">{months(e[1], e[2])}, {pct(e[3] ?? 0)} av annonserna</span>
        </div>
      ))}
    </Up>}
    <Foot>En epok är en månad där ett tema fanns i minst 25 % av de nya annonserna. Grått: inget tema nådde dit.</Foot>
  </> });

  out.push({ theme: 'blush', label: 'Teman', body: <>
    <Kicker>Dina teman</Kicker>
    <Line>2026 var ditt år</Line>
    <Big i={1} base={64} text={topTheme ? `av ${THEME[topTheme][1]}` : THEME.other[1]} />
    <Shares rows={[...themeRows.slice(0, 4).map((t) => [THEME[t][0], d.themes[t], m.themes[t]] as [string, number, number]),
      [THEME.other[0], d.themes.other, m.themes.other]]} />
    <Foot>Klassat på rubrik och brödtext, första träff gäller: Black Week, Singles Day, rea, jul, nyheter. Det röda strecket är medianen.</Foot>
  </> });

  if (d.uniqueTexts > 0) out.push({ theme: 'white', deco: 'pills', label: 'Texter', body: <>
    <Kicker>Copy</Kicker>
    <Big i={1} base={112} text={num(d.uniqueTexts)}><Count to={d.uniqueTexts} /></Big>
    <Line i={2}>unika annonstexter. Varje text kördes i snitt i {num(d.adsPerText ?? 0)} annonser. Medianen: {num(m.adsPerText)}.</Line>
    <Foot>Plats {d.uniqueTextsRank} av {d.peers} på antal texter.</Foot>
  </> });

  if (d.lifeMedian !== null && d.le7 !== null) out.push({ theme: 'rose', deco: 'rings', label: 'Livslängd', body: <>
    <Kicker>Livslängd</Kicker>
    <Line>Dina stoppade annonser gick i median</Line>
    <Big i={1} base={104} text={`${d.lifeMedian} ${d.lifeMedian === 1 ? 'dag' : 'dagar'}`} />
    <Line i={2}>{pct(d.le7)} stängdes inom en vecka.</Line>
    <Foot>Medianen bland märkena: {Math.round(m.lifeMedian)} dagar, och {pct(m.le7)} stängda inom en vecka. Räknat på {num(d.stopped)} annonser som både startade och stoppades under perioden.</Foot>
  </> });

  const L = d.longest;
  out.push({ theme: 'paper', deco: 'orb', label: 'Långkörare', body: <>
    <Kicker>Din långkörare</Kicker>
    {L.running ? <>
      <Line>En annons har gått sedan</Line>
      <Big i={1} base={72} text={day(L.start, !L.start.startsWith('2026'))} />
      <Line i={2}>{num(L.days)} dagar, och den gick fortfarande 30 november.</Line>
    </> : <>
      <Line>En annons gick i</Line>
      <Big i={1} base={104} text={`${num(L.days)} dagar`} />
      <Line i={2}>Den startade {day(L.start, true)}.</Line>
    </>}
    <AdLink ad={L} i={3} />
  </> });

  if (d.top5.length) out.push({ theme: 'ink', label: 'Topp 5', body: <>
    <Kicker>Dina topp {d.top5.length}</Kicker>
    <Line>Dina största annonser i år, räknat i räckvidd i EU.</Line>
    <Up i={2} className="mt-5 divide-y divide-white/10">
      {d.top5.map((a, k) => (
        <a key={a.id} href={metaAdUrl(a.id)} target="_blank" rel="noopener noreferrer"
          className="group flex items-center gap-4 py-3 transition hover:bg-white/5">
          <span className="w-7 text-[30px] font-black leading-none text-[var(--accent)]">{k + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[21px] font-black tracking-[-0.03em]">{compact(a.reach)}</span>
            <span className="block truncate text-[12px] text-[var(--muted)]">startade {day(a.start)} · Annons av {a.page}</span>
          </span>
          <ArrowUpRight size={18} className="text-[var(--muted)] transition group-hover:text-white" />
        </a>
      ))}
    </Up>
    {d.top10Share !== null && <Foot>Dina 10 % största annonser stod för {pct(d.top10Share)} av räckvidden. Medianen: {pct(m.top10Share)}. Länkarna går till Meta Ad Library.</Foot>}
  </> });

  if (d.topCountry) out.push({ theme: 'blush', deco: 'dots', label: 'Marknader', body: <>
    <Kicker>Marknader</Kicker>
    <Line>Ditt största land</Line>
    <Big i={1} base={88} text={country(d.topCountry.cc)} />
    <Line i={2}>{d.topCountry.rank === 1 ? `Störst av ${d.topCountry.of} nordiska märken där.` : `Plats ${d.topCountry.rank} av ${d.topCountry.of} nordiska märken där.`} {pct(d.seShare)} av dina annonser nådde Sverige. Medianen: {pct(m.seShare)}.</Line>
    <Foot>Räckvidd i {d.countriesReached} länder i EU och Storbritannien. Texter på {d.languages} språk.</Foot>
  </> });

  out.push({ theme: 'ink', deco: 'burst', label: 'Black Week', body: d.bw ? <>
    <Kicker>Black Week</Kicker>
    <Line>Din första Black Week-annons startade</Line>
    <Big i={1} base={80} text={day(d.bw.first)} />
    <Line i={2}>{m.bwFirst && (() => {
      const k = daysBetween(d.bw!.first, m.bwFirst);
      return k === 0 ? 'Samma dag som medianen.' : `${Math.abs(k)} ${Math.abs(k) === 1 ? 'dag' : 'dagar'} ${k > 0 ? 'före' : 'efter'} medianen, ${day(m.bwFirst)}.`;
    })()} {num(d.bw.n)} annonser nämnde Black Week{d.bw.early ? ', och du öppnade med förtur' : ''}.</Line>
    <Foot>{d.bwBrands} av {d.peers} märken nämnde Black Week i annonser från 1 september.</Foot>
  </> : <>
    <Kicker>Black Week</Kicker>
    <Big i={1} base={80} text="Du stod över" />
    <Line i={2}>Ingen av dina annonser nämnde Black Week. {d.bwBrands} av {d.peers} märken gjorde det.</Line>
  </> });

  const R = d.rival;
  if (R) out.push({ theme: 'white', label: 'Rival', body: <>
    <Kicker>Du mot</Kicker>
    <Big i={1} base={72} text={R.name} />
    <Line i={2}>{R.sameCat ? `Närmast dig i antal annonser inom ${d.category}.` : 'Närmast dig i antal annonser.'}</Line>
    <Duel rival={R.name} rows={[
      ['Startade annonser', d.started, R.started], ['Dagar med nya annonser', d.launchDays, R.launchDays],
      ['Unika texter', d.uniqueTexts, R.uniqueTexts],
      ...(d.lifeMedian !== null && R.lifeMedian !== null ? [['Livslängd i median, dagar', d.lifeMedian, R.lifeMedian] as [string, number, number]] : []),
    ]} />
    <Up i={4} className="mt-6">
      <Link href={`/scrollback/facebook-ads/${R.slug}`} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-rose-600">
        Se Scrollback 2026 för {R.name} <ArrowUpRight size={16} />
      </Link>
    </Up>
    <Foot>Deras annonsprofil: {PROFILES[R.profile][0]}.</Foot>
  </> });

  const [title, line] = PROFILES[d.profile.key];
  out.push({ theme: 'rose', deco: 'burst', label: 'Annonsprofil', body: <>
    <Kicker>Din annonsprofil</Kicker>
    <Big i={1} base={80} text={title} />
    <Line i={2}>{line(d)}</Line>
    <Foot>{(() => {
      const others = d.peers - 1, k = Math.round((1 - d.profile.beaten) * others);
      return `Här sticker du ut mest. ${k === 0 ? `Inget av de andra ${others} märkena` : `${k} av de andra ${others} märkena`} kom minst lika långt.`;
    })()}</Foot>
  </> });

  // Wrapped-style summary, made to be screenshotted (no download: the numbers stay behind the terms gate).
  const tiles: [string, string][] = [
    ['Annonser', num(d.started)], ['Största dag', day(d.maxDay[0])],
    ['Lanseringsdag', WEEKDAY[fav]], ['Årets tema', topTheme ? THEME[topTheme][0] : THEME.other[0]],
    ['Längsta annons', `${num(L.days)} dagar`],
    d.topCountry ? ['Största land', country(d.topCountry.cc)] : ['Unika texter', num(d.uniqueTexts)],
  ];
  out.push({ theme: 'paper', deco: 'pills', label: 'Ditt 2026', body: <>
    <Kicker>Ditt 2026</Kicker>
    <Big i={1} base={56} text={name} />
    <Up i={2}><div className="mt-2 text-[26px] font-black tracking-[-0.03em] text-[var(--accent)]">{title}</div></Up>
    <Up i={3} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
      {tiles.map(([k, v]) => (
        <div key={k}>
          <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{k}</div>
          <div className="mt-1 text-[22px] font-black leading-tight tracking-[-0.03em]">{v}</div>
        </div>
      ))}
    </Up>
    <Foot>genome.kirimedia.co/scrollback/facebook-ads · Källa: Meta Ad Library</Foot>
  </> });

  out.push({ theme: 'ink', label: 'Slut', body: <>
    <Kicker>Det Ad Library inte visar</Kicker>
    <Big i={1} base={60} text="Vad gav det i marginal?" />
    <Line i={2}>Annonsbiblioteket visar volym och räckvidd. Inte spend, ROAS eller vad som blev kvar efter varukostnad och frakt. Det räknar vi fram tillsammans med dig.</Line>
    <Up i={3} className="relative z-10 mt-7 flex flex-col gap-3">
      <Contact topic={`Scrollback 2026 genomgång: ${name}`} label="Din e-post, så bokar vi en genomgång" cta="Boka en genomgång"
        after=" och bokar en tid" note="Vi använder adressen bara för att boka genomgången." />
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://genome.kirimedia.co/scrollback/facebook-ads/${slug}`)}`}
        target="_blank" rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold ring-1 ring-current/30 transition hover:ring-current/60">
        Dela på LinkedIn <ArrowUpRight size={16} />
      </a>
      <p className="text-center text-[13px] text-[var(--muted)]">Tagga KiriMedia så ser vi den.</p>
      <div className="flex justify-center gap-5 text-[14px] text-[var(--muted)]">
        <button onClick={share} className="underline underline-offset-4">{copied ? 'Länken är kopierad' : 'Kopiera länken'}</button>
        <Link href="/scrollback/facebook-ads" className="underline underline-offset-4">Se alla märken</Link>
      </div>
    </Up>
    <Foot>Källa: Meta Ad Library, annonser som visats i EU och Storbritannien 1 januari till 30 november 2026.</Foot>
  </> });
  return out;
}

export function Story({ name, slug, d }: { name: string; slug: string; d: RecapData }) {
  const [copied, setCopied] = useState(false);
  const share = useCallback(async () => {
    const url = location.href;
    if (navigator.share) { await navigator.share({ title: `${name} · Scrollback 2026`, url }).catch(() => {}); return; }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }, [name]);
  return <StoryPlayer title={`Scrollback 2026 för ${name}`} tag="2026" closeHref="/scrollback/facebook-ads" cards={cards(name, slug, d, share, copied)} />;
}
