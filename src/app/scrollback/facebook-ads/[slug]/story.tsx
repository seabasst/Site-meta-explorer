'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { metaAdUrl } from '@/lib/meta-ad-url';
import { Ghost } from '@/app/dashboard/v3/ui';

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

const CARD_MS = 6500;
const QUIZ_MS = 2200; // how long the answer stays before the volume card
// Quiz options: the real count rounded to two significant figures plus three decoys. The factor set is picked from
// the count itself, so the right answer lands in a different slot per brand without Math.random (SSR-safe).
const QUIZ_SETS = [[1, 1.7, 2.6, 4], [0.5, 1, 1.7, 2.8], [0.35, 0.6, 1, 1.7], [0.25, 0.4, 0.65, 1]];
const round2 = (n: number) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
const num = (n: number) => n.toLocaleString('sv-SE');
const pct = (x: number) => `${Math.round(x * 100)} %`;
const country = (cc: string) => { try { return new Intl.DisplayNames(['sv'], { type: 'region' }).of(cc) ?? cc; } catch { return cc; } };
const day = (iso: string, year = false) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('sv-SE',
  { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
const month = (m: number) => new Date(Date.UTC(2026, m - 1, 1)).toLocaleDateString('sv-SE', { month: 'long', timeZone: 'UTC' });
const months = (a: number, b: number) => a === b ? month(a) : `${month(a)} till ${month(b)}`;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const compact = (n: number) => n >= 1e6 ? `${(n / 1e6).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} milj.`
  : n >= 1e4 ? `${Math.round(n / 1e3)} 000` : num(n);
const WEEKDAY = ['måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag', 'söndag'];
// Up to `base` px, but small enough that the longest word fits the card (the story frame is a size container).
// Words break only at plain spaces; numbers use sv-SE no-break spaces, so they stay on one line.
const fit = (text: string, base: number) => {
  const chars = Math.max(...text.split(' ').map((w) => w.length));
  return `min(${base}px, calc((100cqw - 3.5rem) / ${(chars * 0.62).toFixed(2)}))`;
};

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

// Genome's palette (src/app/dashboard/v3): paper, stone ink, rose and its blush tint. --shape colours the decoration,
// --eyes the ghost's eyes (the card colour).
const THEMES = {
  ink: 'bg-stone-900 text-[#FAF9F7] [--accent:#fb7185] [--shape:#e11d48] [--eyes:#1c1917] [--muted:rgba(250,249,247,.62)]',
  rose: 'bg-rose-600 text-white [--accent:#ffe4e6] [--shape:#fb7185] [--eyes:#e11d48] [--muted:rgba(255,255,255,.78)]',
  paper: 'bg-[#FAF9F7] text-stone-900 [--accent:#e11d48] [--shape:#ffe4e6] [--eyes:#FAF9F7] [--muted:rgba(28,25,23,.58)]',
  blush: 'bg-[#ffe4e6] text-stone-900 [--accent:#e11d48] [--shape:#fda4af] [--eyes:#ffe4e6] [--muted:rgba(28,25,23,.62)]',
  white: 'bg-white text-stone-900 [--accent:#e11d48] [--shape:#ffe4e6] [--eyes:#ffffff] [--muted:rgba(28,25,23,.58)]',
} as const;

type DecoKind = 'orb' | 'rings' | 'pills' | 'dots' | 'burst' | 'ghost';
type Card = { theme: keyof typeof THEMES; deco?: DecoKind; label: string; body: React.ReactNode; quiz?: boolean };

// Shapes in the lower right corner, mostly off the card so they never sit under the text.
function Deco({ kind }: { kind: DecoKind }) {
  const box = 'pointer-events-none absolute -bottom-[18cqw] -right-[18cqw] h-[62cqw] w-[62cqw]';
  const shape = { background: 'var(--shape)' };
  return (
    <div aria-hidden className={`${box} g-pop`}>
      <div className="g-float h-full w-full">
        {kind === 'orb' && <div className="h-full w-full rounded-full" style={shape} />}
        {kind === 'ghost' && <Ghost eyes="var(--eyes)" className="h-[86%] w-[86%] -rotate-12 text-[var(--shape)]" />}
        {kind === 'rings' && [1, 0.72, 0.44].map((s) => (
          <div key={s} className="absolute inset-0 m-auto rounded-full border-[3px]" style={{ width: `${s * 100}%`, height: `${s * 100}%`, borderColor: 'var(--shape)' }} />
        ))}
        {kind === 'pills' && [0, 1, 2].map((k) => (
          <div key={k} className="absolute left-[8%] h-[16%] w-[92%] -rotate-[24deg] rounded-full" style={{ ...shape, top: `${22 + k * 22}%`, opacity: 1 - k * 0.3 }} />
        ))}
        {kind === 'dots' && (
          <div className="grid h-full w-full grid-cols-6 place-items-center">
            {Array.from({ length: 36 }, (_, k) => <span key={k} className="h-[34%] w-[34%] rounded-full" style={shape} />)}
          </div>
        )}
        {kind === 'burst' && Array.from({ length: 12 }, (_, k) => (
          <div key={k} className="absolute left-1/2 top-1/2 h-[7%] w-1/2 origin-left rounded-full" style={{ ...shape, transform: `rotate(${k * 30}deg)` }} />
        ))}
      </div>
    </div>
  );
}

// Ease-out count from 0; jumps straight to the value when the visitor prefers reduced motion.
function Count({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1100;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = ms ? Math.min(1, (t - t0) / ms) : 1;
      setV(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{num(v)}</>;
}

const Up = ({ i = 0, className = '', children }: { i?: number; className?: string; children: React.ReactNode }) => (
  <div className={`g-up ${className}`} style={{ animationDelay: `${120 + i * 140}ms` }}>{children}</div>
);
const Kicker = ({ children }: { children: React.ReactNode }) => (
  <Up><div className="text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">{children}</div></Up>
);
const Big = ({ i, base, text, children }: { i?: number; base: number; text: string; children?: React.ReactNode }) => (
  <Up i={i}><div className="font-black leading-[0.92] tracking-[-0.05em]" style={{ fontSize: fit(text, base) }}>{children ?? text}</div></Up>
);
const Line = ({ i, children }: { i?: number; children: React.ReactNode }) => (
  <Up i={i}><p className="mt-4 text-[19px] font-medium leading-snug">{children}</p></Up>
);
const Foot = ({ children }: { children: React.ReactNode }) => (
  <Up i={5} className="pt-6"><p className="text-[13px] leading-relaxed text-[var(--muted)]">{children}</p></Up>
);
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

function Duel({ rows, rival }: { rows: [string, number, number][]; rival: string }) {
  return (
    <Up i={3} className="mt-6 space-y-4">
      <div className="flex gap-4 text-[12px] font-semibold">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />Du</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-current opacity-30" />{rival}</span>
      </div>
      {rows.map(([label, a, b], k) => {
        const max = Math.max(1, a, b);
        return (
          <div key={label}>
            <div className="text-[13px] text-[var(--muted)]">{label}</div>
            {[a, b].map((v, j) => (
              <div key={j} className="mt-1 flex items-center gap-2">
                <div className="g-wide h-3 rounded-full" style={{ width: `${Math.max(2, (v / max) * 78)}%`, animationDelay: `${500 + k * 90 + j * 40}ms`,
                  background: j ? 'currentColor' : 'var(--accent)', opacity: j ? 0.3 : 1 }} />
                <span className="text-[14px] font-bold">{num(v)}</span>
              </div>
            ))}
          </div>
        );
      })}
    </Up>
  );
}

function cards(name: string, slug: string, d: RecapData, share: () => void, copied: boolean, guess: number | null, setGuess: (n: number) => void): Card[] {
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
  const answer = round2(d.started);
  const options = [...new Set(QUIZ_SETS[d.started % 4].map((f) => round2(Math.max(1, d.started * f))))];
  if (options.length >= 3) out.push({ theme: 'blush', label: 'Gissa', quiz: true, body: <>
    <Kicker>Gissa först</Kicker>
    <Big i={1} base={60} text="Hur många annonser startade du i år?" />
    <Up i={2} className="mt-7 grid grid-cols-2 gap-3">
      {options.map((o) => (
        <button key={o} onClick={() => guess === null && setGuess(o)} aria-pressed={guess === o} disabled={guess !== null && o !== answer && o !== guess}
          className={`rounded-2xl py-4 text-[26px] font-black tracking-[-0.03em] ring-1 transition ${
            guess === null ? 'ring-current/30 hover:bg-current/10 hover:ring-current/70'
            : o === answer ? 'bg-stone-900 text-white ring-stone-900'
            : o === guess ? 'line-through opacity-45 ring-current/30' : 'opacity-30 ring-current/20'}`}>
          {num(o)}
        </button>
      ))}
    </Up>
    {guess !== null && <Up><p className="mt-5 text-[22px] font-black tracking-[-0.02em]">
      {guess === answer ? 'Rätt. Du har koll.' : `Nej, det var ${guess < answer ? 'fler' : 'färre'}.`}
    </p></Up>}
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
      <Contact name={name} />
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

// The end card's lead form: lands in the same Notion sign-up database as the landing's request form.
function Contact({ name }: { name: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Skriv en giltig e-postadress.'); return; }
    setState('sending'); setError('');
    const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, topic: `Scrollback 2026 genomgång: ${name}` }) }).catch(() => null);
    if (r?.ok) setState('done');
    else { setError('Det gick inte att skicka. Försök igen.'); setState('idle'); }
  }
  if (state === 'done') return (
    <p className="rounded-2xl bg-white/10 px-4 py-4 text-[15px] leading-relaxed">
      Tack. Vi hör av oss till <b>{email.trim()}</b> och bokar en tid.
    </p>
  );
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <label htmlFor="c-email" className="text-[13px] font-semibold">Din e-post, så bokar vi en genomgång</label>
      <input id="c-email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }}
        placeholder="du@foretag.se"
        className="rounded-full bg-white/10 px-5 py-3.5 text-[15px] text-white outline-none ring-1 ring-white/20 transition placeholder:text-white/40 focus:ring-2 focus:ring-rose-400" />
      {error && <p className="text-[13px] text-rose-300" role="alert">{error}</p>}
      <button type="submit" disabled={state === 'sending'}
        className="rounded-full bg-rose-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60">
        {state === 'sending' ? 'Skickar…' : 'Boka en genomgång'}
      </button>
      <p className="text-[12px] text-[var(--muted)]">Vi använder adressen bara för att boka genomgången.</p>
    </form>
  );
}

export function Story({ name, slug, d }: { name: string; slug: string; d: RecapData }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const share = useCallback(async () => {
    const url = location.href;
    if (navigator.share) { await navigator.share({ title: `${name} · Scrollback 2026`, url }).catch(() => {}); return; }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }, [name]);
  const list = cards(name, slug, d, share, copied, guess, setGuess);
  const last = list.length - 1;
  const go = useCallback((n: number) => setI((c) => Math.max(0, Math.min(last, c + n))), [last]);
  const card = list[i];
  const waiting = !!card.quiz && guess === null;
  const ms = card.quiz ? QUIZ_MS : CARD_MS;

  useEffect(() => {
    if (paused || waiting || i === last) return;
    const t = setTimeout(() => go(1), ms);
    return () => clearTimeout(t);
  }, [i, paused, waiting, ms, last, go]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input')) return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [go]);

  // Tap left third = back, rest = forward; holding pauses. Links and buttons keep their own clicks.
  const [down, setDown] = useState<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('a,button,input,label,form')) return;
    setDown(Date.now()); setPaused(true);
  };
  const onUp = (e: React.PointerEvent) => {
    if (down === null) return;
    const tap = Date.now() - down < 250;
    setDown(null); setPaused(false);
    if (!tap) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    go(e.clientX - r.left < r.width / 3 ? -1 : 1);
  };

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#FAF9F7] antialiased md:py-6"
      style={{ fontFamily: 'var(--font-geist-sans), system-ui, sans-serif' }}>
      <style>{`
        .g-up{opacity:0;transform:translateY(16px);animation:g-up .6s cubic-bezier(.2,.7,.2,1) forwards}
        .g-grow{transform:scaleY(0);transform-origin:bottom;animation:g-grow .7s cubic-bezier(.2,.7,.2,1) forwards}
        .g-wide{transform:scaleX(0);transform-origin:left;animation:g-wide .8s cubic-bezier(.2,.7,.2,1) forwards}
        .g-pop{opacity:0;transform:scale(.4) rotate(-20deg);animation:g-pop .9s cubic-bezier(.3,1.4,.4,1) .1s forwards}
        .g-float{animation:g-float 7s ease-in-out infinite alternate}
        .g-bar{animation:g-bar ${CARD_MS}ms linear forwards}
        @keyframes g-up{to{opacity:1;transform:none}}
        @keyframes g-grow{to{transform:scaleY(1)}}
        @keyframes g-wide{to{transform:scaleX(1)}}
        @keyframes g-pop{to{opacity:1;transform:none}}
        @keyframes g-float{to{transform:translate(-4%,-5%) rotate(8deg)}}
        @keyframes g-bar{from{width:0}to{width:100%}}
        @media (prefers-reduced-motion:reduce){.g-up,.g-grow,.g-wide,.g-pop,.g-float{animation:none;opacity:1;transform:none}}
      `}</style>
      <div className="flex items-center gap-4">
        <button onClick={() => go(-1)} disabled={i === 0} aria-label="Föregående"
          className="hidden h-11 w-11 place-items-center rounded-full bg-white text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 disabled:opacity-0 md:grid">
          <ChevronLeft size={20} />
        </button>
        <section
          aria-roledescription="berättelse" aria-label={`Scrollback 2026 för ${name}`}
          onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { setDown(null); setPaused(false); }}
          className={`@container relative flex h-[100dvh] w-screen select-none flex-col overflow-hidden transition-colors duration-500 md:h-[min(860px,92dvh)] md:w-auto md:aspect-[9/16] md:rounded-[32px] md:shadow-[0_30px_80px_-20px_rgba(28,25,23,0.35)] md:ring-1 md:ring-stone-200/60 ${THEMES[card.theme]}`}
        >
          {card.deco && <Deco key={`deco-${i}`} kind={card.deco} />}
          <div className="relative z-10 flex gap-1 px-4 pt-4">
            {list.map((_, j) => (
              <div key={j} className="h-[3px] flex-1 overflow-hidden rounded-full bg-current/20">
                <div key={j === i ? `on-${i}` : j}
                  className={`h-full rounded-full bg-current ${j === i && i < last && !waiting ? 'g-bar' : ''}`}
                  style={{ width: j < i || (j === i && i === last) ? '100%' : j > i || waiting ? 0 : undefined,
                    animationDuration: `${ms}ms`, animationPlayState: paused ? 'paused' : 'running' }} />
              </div>
            ))}
          </div>
          <div className="relative z-10 flex items-center gap-2 px-4 pt-3 text-[13px]">
            <span className="h-4 w-4 rounded-[6px] bg-[var(--accent)]" aria-hidden />
            <span className="font-bold tracking-[-0.02em]">scrollback</span>
            <span className="text-[var(--muted)]">2026</span>
            <span className="flex-1" />
            {i < last && (
              <button onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Spela' : 'Pausa'} className="rounded-full p-2 transition hover:bg-current/10">
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <Link href="/scrollback/facebook-ads" aria-label="Stäng" className="rounded-full p-2 transition hover:bg-current/10"><X size={18} /></Link>
          </div>
          <div key={i} className="relative z-10 flex flex-1 flex-col overflow-y-auto px-7 pb-8 pt-4" aria-live="polite">
            <span className="sr-only">Kort {i + 1} av {list.length}: {card.label}</span>
            <div className="flex-1" />
            {card.body}
            <div className="flex-[1.4]" />
          </div>
        </section>
        <button onClick={() => go(1)} disabled={i === last} aria-label="Nästa"
          className="hidden h-11 w-11 place-items-center rounded-full bg-white text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 disabled:opacity-0 md:grid">
          <ChevronRight size={20} />
        </button>
      </div>
    </main>
  );
}
