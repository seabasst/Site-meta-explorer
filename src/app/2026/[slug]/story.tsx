'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { metaAdUrl } from '@/lib/meta-ad-url';

// The shape written by data/genome-2026/build_recaps.py into GenomeRecap.data.
type Ad = { id: string; page: string; start: string };
export type RecapData = {
  category: string; started: number; months: number[]; maxDay: [string, number]; launchDays: number;
  uniqueTexts: number; adsPerText: number | null; stopped: number; lifeMedian: number | null; le7: number | null;
  longest: Ad & { running: boolean; days: number }; topAd: Ad & { reach: number }; top10Share: number | null;
  seShare: number; novShare: number; languages: number; countriesReached: number;
  bw: { first: string; n: number; early: boolean } | null;
  window: [string, string]; days: number; peers: number; startedRank: number; catRank: number; catSize: number;
  uniqueTextsRank: number; topCountry: { cc: string; reach: number; rank: number; of: number } | null; bwBrands: number;
  profile: { key: keyof typeof PROFILES; beaten: number };
  medians: Record<'started' | 'launchDays' | 'uniqueTexts' | 'adsPerText' | 'lifeMedian' | 'le7' | 'seShare' | 'novShare'
    | 'top10Share' | 'languages' | 'countriesReached', number> & { bwFirst: string | null };
};

const CARD_MS = 6500;
const num = (n: number) => n.toLocaleString('sv-SE');
const pct = (x: number) => `${Math.round(x * 100)} %`;
const country = (cc: string) => { try { return new Intl.DisplayNames(['sv'], { type: 'region' }).of(cc) ?? cc; } catch { return cc; } };
const day = (iso: string, year = false) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('sv-SE',
  { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const compact = (n: number) => n >= 1e6 ? `${(n / 1e6).toLocaleString('sv-SE', { maximumFractionDigits: 1 })}\u00a0milj.`
  : n >= 1e4 ? `${Math.round(n / 1e3)}\u00a0000` : num(n);
// Up to `base` px, but small enough that the longest word fits the card (the story frame is a size container).
// Words break only at plain spaces; numbers use sv-SE no-break spaces, so they stay on one line.
const fit = (text: string, base: number) => {
  const chars = Math.max(...text.split(' ').map((w) => w.length));
  return `min(${base}px, calc((100cqw - 3.5rem) / ${(chars * 0.6).toFixed(2)}))`;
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

const THEMES = {
  ink: 'bg-[#141210] text-[#FAF9F7] [--accent:#fb7185] [--muted:rgba(250,249,247,.62)]',
  rose: 'bg-rose-600 text-white [--accent:#ffe4e6] [--muted:rgba(255,255,255,.75)]',
  paper: 'bg-[#FAF9F7] text-stone-900 [--accent:#e11d48] [--muted:#78716c]',
  blush: 'bg-rose-100 text-rose-950 [--accent:#e11d48] [--muted:rgba(76,5,25,.65)]',
} as const;

type Card = { theme: keyof typeof THEMES; label: string; body: React.ReactNode };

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
  <Up><div className="text-[13px] font-medium uppercase tracking-[0.16em] text-[var(--accent)]">{children}</div></Up>
);
const Big = ({ i, base, text, children }: { i?: number; base: number; text: string; children?: React.ReactNode }) => (
  <Up i={i}><div className="font-semibold leading-[0.95] tracking-[-0.04em]" style={{ fontSize: fit(text, base) }}>{children ?? text}</div></Up>
);
const Line = ({ i, children }: { i?: number; children: React.ReactNode }) => (
  <Up i={i}><p className="mt-4 text-[19px] leading-snug">{children}</p></Up>
);
const Foot = ({ children }: { children: React.ReactNode }) => (
  <Up i={4} className="pt-6"><p className="text-[13px] leading-relaxed text-[var(--muted)]">{children}</p></Up>
);
const AdLink = ({ ad, i }: { ad: Ad; i: number }) => (
  <Up i={i}>
    <a href={metaAdUrl(ad.id)} target="_blank" rel="noopener noreferrer"
      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/15 px-4 py-2.5 text-[15px] font-medium ring-1 ring-current/20 transition hover:ring-current/50">
      Se annonsen i Meta Ad Library <ArrowUpRight size={16} />
    </a>
    <p className="mt-2 text-[13px] text-[var(--muted)]">Annons av {ad.page}</p>
  </Up>
);

function Months({ months }: { months: number[] }) {
  const max = Math.max(1, ...months);
  const peak = months.indexOf(max);
  return (
    <Up i={3} className="mt-8">
      <div className="flex h-28 items-end gap-1.5" aria-label="Startade annonser per månad">
        {months.map((m, i) => (
          <div key={i} className="g-grow flex-1 rounded-t-[5px]" title={`${num(m)}`}
            style={{ height: `${Math.max(2, (m / max) * 100)}%`, background: i === peak ? 'var(--accent)' : 'currentColor',
              opacity: i === peak ? 1 : 0.22, animationDelay: `${400 + i * 50}ms` }} />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 text-center text-[11px] text-[var(--muted)]">
        {'JFMAMJJASON'.split('').map((c, i) => <span key={i} className="flex-1">{c}</span>)}
      </div>
    </Up>
  );
}

function cards(name: string, d: RecapData, share: () => void, copied: boolean): Card[] {
  const m = d.medians;
  const out: Card[] = [];
  out.push({ theme: 'ink', label: 'Intro', body: <>
    <Kicker>Genome 2026</Kicker>
    <Big i={1} base={88} text={name} />
    <Line i={2}>Ditt annonsår på Meta, 1 januari till 30 november.</Line>
    <Foot>Jämfört med {d.peers} svenska D2C-märken. Tryck för att fortsätta.</Foot>
  </> });
  out.push({ theme: 'rose', label: 'Volym', body: <>
    <Kicker>Volym</Kicker>
    <Line>Du startade</Line>
    <Big i={1} base={104} text={num(d.started)}><Count to={d.started} /></Big>
    <Line i={2}>annonser i år. {d.startedRank === 1 ? `Flest av alla ${d.peers} märken.` : `Plats ${d.startedRank} av ${d.peers}.`} Medianen var {num(Math.round(m.started))}.</Line>
    {d.catSize > 1 && <Foot>Plats {d.catRank} av {d.catSize} inom {d.category}.</Foot>}
  </> });
  out.push({ theme: 'paper', label: 'Rytm', body: <>
    <Kicker>Rytm</Kicker>
    <Line>Din största dag var</Line>
    <Big i={1} base={72} text={day(d.maxDay[0])} />
    <Line i={2}>{num(d.maxDay[1])} nya annonser på en dag.</Line>
    <Months months={d.months} />
    <Foot>Du lanserade något nytt {d.launchDays} av {d.days} dagar. Medianen: {Math.round(m.launchDays)}.</Foot>
  </> });
  if (d.uniqueTexts > 0) out.push({ theme: 'ink', label: 'Texter', body: <>
    <Kicker>Copy</Kicker>
    <Big i={1} base={104} text={num(d.uniqueTexts)}><Count to={d.uniqueTexts} /></Big>
    <Line i={2}>unika annonstexter. Varje text kördes i snitt i {num(d.adsPerText ?? 0)} annonser. Medianen: {num(m.adsPerText)}.</Line>
    <Foot>Plats {d.uniqueTextsRank} av {d.peers} på antal texter.</Foot>
  </> });
  if (d.lifeMedian !== null && d.le7 !== null) out.push({ theme: 'blush', label: 'Livslängd', body: <>
    <Kicker>Livslängd</Kicker>
    <Line>Dina stoppade annonser gick i median</Line>
    <Big i={1} base={96} text={`${d.lifeMedian}\u00a0${d.lifeMedian === 1 ? 'dag' : 'dagar'}`} />
    <Line i={2}>{pct(d.le7)} stängdes inom en vecka.</Line>
    <Foot>Medianen bland märkena: {Math.round(m.lifeMedian)} dagar, och {pct(m.le7)} stängda inom en vecka. Räknat på {num(d.stopped)} annonser som både startade och stoppades under perioden.</Foot>
  </> });
  const L = d.longest;
  out.push({ theme: 'paper', label: 'Långkörare', body: <>
    <Kicker>Din långkörare</Kicker>
    {L.running ? <>
      <Line>En annons har gått sedan</Line>
      <Big i={1} base={64} text={day(L.start, !L.start.startsWith('2026'))} />
      <Line i={2}>{num(L.days)} dagar, och den gick fortfarande 30 november.</Line>
    </> : <>
      <Line>En annons gick i</Line>
      <Big i={1} base={96} text={`${num(L.days)}\u00a0dagar`} />
      <Line i={2}>Den startade {day(L.start, true)}.</Line>
    </>}
    <AdLink ad={L} i={3} />
  </> });
  if (d.topAd.reach > 0) out.push({ theme: 'ink', label: 'Största annons', body: <>
    <Kicker>Din största annons</Kicker>
    <Line>nådde</Line>
    <Big i={1} base={96} text={compact(d.topAd.reach)} />
    <Line i={2}>konton i EU. Den startade {day(d.topAd.start)}.</Line>
    <AdLink ad={d.topAd} i={3} />
    {d.top10Share !== null && <Foot>Dina 10 % största annonser stod för {pct(d.top10Share)} av räckvidden. Medianen: {pct(m.top10Share)}.</Foot>}
  </> });
  if (d.topCountry) out.push({ theme: 'rose', label: 'Marknader', body: <>
    <Kicker>Marknader</Kicker>
    <Line>Ditt största land</Line>
    <Big i={1} base={80} text={country(d.topCountry.cc)} />
    <Line i={2}>{d.topCountry.rank === 1 ? `Störst av ${d.topCountry.of} svenska märken där.` : `Plats ${d.topCountry.rank} av ${d.topCountry.of} svenska märken där.`} {pct(d.seShare)} av dina annonser nådde Sverige. Medianen: {pct(m.seShare)}.</Line>
    <Foot>Räckvidd i {d.countriesReached} länder i EU och Storbritannien. Texter på {d.languages} språk.</Foot>
  </> });
  out.push({ theme: 'paper', label: 'Black Week', body: d.bw ? <>
    <Kicker>Black Week</Kicker>
    <Line>Din första Black Week-annons startade</Line>
    <Big i={1} base={72} text={day(d.bw.first)} />
    <Line i={2}>{m.bwFirst && (() => {
      const k = daysBetween(d.bw!.first, m.bwFirst);
      return k === 0 ? 'Samma dag som medianen.' : `${Math.abs(k)} ${Math.abs(k) === 1 ? 'dag' : 'dagar'} ${k > 0 ? 'före' : 'efter'} medianen, ${day(m.bwFirst)}.`;
    })()} {num(d.bw.n)} annonser nämnde Black Week{d.bw.early ? ', och du öppnade med förtur' : ''}.</Line>
    <Foot>{d.bwBrands} av {d.peers} märken nämnde Black Week i annonser från 1 september.</Foot>
  </> : <>
    <Kicker>Black Week</Kicker>
    <Big i={1} base={72} text="Du stod över" />
    <Line i={2}>Ingen av dina annonser nämnde Black Week. {d.bwBrands} av {d.peers} märken gjorde det.</Line>
  </> });
  const [title, line] = PROFILES[d.profile.key];
  out.push({ theme: 'blush', label: 'Annonsprofil', body: <>
    <Kicker>Din annonsprofil</Kicker>
    <Big i={1} base={72} text={title} />
    <Line i={2}>{line(d)}</Line>
    <Foot>{(() => {
      const others = d.peers - 1, k = Math.round((1 - d.profile.beaten) * others);
      return `Här sticker du ut mest. ${k === 0 ? `Inget av de andra ${others} märkena` : `${k} av de andra ${others} märkena`} kom minst lika långt.`;
    })()}</Foot>
  </> });
  out.push({ theme: 'ink', label: 'Slut', body: <>
    <Kicker>Det Ad Library inte visar</Kicker>
    <Big i={1} base={56} text="Vad gav det i marginal?" />
    <Line i={2}>Annonsbiblioteket visar volym och räckvidd. Inte spend, ROAS eller vad som blev kvar efter varukostnad och frakt. Det räknar vi fram tillsammans med dig.</Line>
    <Up i={3} className="mt-7 flex flex-col gap-3">
      <a href={`mailto:sebastian@kirimedia.co?subject=${encodeURIComponent(`Genome 2026: ${name}`)}`}
        className="rounded-full bg-rose-600 py-3.5 text-center text-[15px] font-medium text-white transition hover:bg-rose-500">
        Boka en genomgång
      </a>
      <button onClick={share} className="rounded-full py-3.5 text-[15px] font-medium ring-1 ring-current/30 transition hover:ring-current/60">
        {copied ? 'Länken är kopierad' : 'Dela ditt Genome 2026'}
      </button>
      <Link href="/2026" className="text-center text-[14px] text-[var(--muted)] underline underline-offset-4">Se alla märken</Link>
    </Up>
    <Foot>Källa: Meta Ad Library, annonser som visats i EU och Storbritannien 1 januari till 30 november 2026.</Foot>
  </> });
  return out;
}

export function Story({ name, d }: { name: string; d: RecapData }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const share = useCallback(async () => {
    const url = location.href;
    if (navigator.share) { await navigator.share({ title: `${name} · Genome 2026`, url }).catch(() => {}); return; }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }, [name]);
  const list = cards(name, d, share, copied);
  const last = list.length - 1;
  const go = useCallback((n: number) => setI((c) => Math.max(0, Math.min(last, c + n))), [last]);

  useEffect(() => {
    if (paused || i === last) return;
    const t = setTimeout(() => go(1), CARD_MS);
    return () => clearTimeout(t);
  }, [i, paused, last, go]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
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
    if ((e.target as HTMLElement).closest('a,button')) return;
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

  const card = list[i];
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#0c0a09] antialiased md:py-6"
      style={{ fontFamily: 'var(--font-geist-sans), system-ui, sans-serif' }}>
      <style>{`
        .g-up{opacity:0;transform:translateY(14px);animation:g-up .6s cubic-bezier(.2,.7,.2,1) forwards}
        .g-grow{transform:scaleY(0);transform-origin:bottom;animation:g-grow .7s cubic-bezier(.2,.7,.2,1) forwards}
        .g-bar{animation:g-bar ${CARD_MS}ms linear forwards}
        @keyframes g-up{to{opacity:1;transform:none}}
        @keyframes g-grow{to{transform:scaleY(1)}}
        @keyframes g-bar{from{width:0}to{width:100%}}
        @media (prefers-reduced-motion:reduce){.g-up,.g-grow{animation:none;opacity:1;transform:none}}
      `}</style>
      <div className="flex items-center gap-4">
        <button onClick={() => go(-1)} disabled={i === 0} aria-label="Föregående"
          className="hidden h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-0 md:grid">
          <ChevronLeft size={20} />
        </button>
        <section
          aria-roledescription="berättelse" aria-label={`Genome 2026 för ${name}`}
          onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { setDown(null); setPaused(false); }}
          className={`@container relative flex h-[100dvh] w-screen select-none flex-col overflow-hidden transition-colors duration-500 md:h-[min(860px,92dvh)] md:w-auto md:aspect-[9/16] md:rounded-[32px] ${THEMES[card.theme]}`}
        >
          <div className="flex gap-1 px-4 pt-4">
            {list.map((_, j) => (
              <div key={j} className="h-[3px] flex-1 overflow-hidden rounded-full bg-current/20">
                <div key={j === i ? `on-${i}` : j}
                  className={`h-full rounded-full bg-current ${j === i && i < last ? 'g-bar' : ''}`}
                  style={{ width: j < i || (j === i && i === last) ? '100%' : j > i ? 0 : undefined, animationPlayState: paused ? 'paused' : 'running' }} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 px-4 pt-3 text-[13px]">
            <span className="h-4 w-4 rounded-[6px] bg-[var(--accent)]" aria-hidden />
            <span className="font-semibold tracking-[-0.02em]">genome</span>
            <span className="text-[var(--muted)]">2026</span>
            <span className="flex-1" />
            {i < last && (
              <button onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Spela' : 'Pausa'} className="rounded-full p-2 transition hover:bg-current/10">
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <Link href="/2026" aria-label="Stäng" className="rounded-full p-2 transition hover:bg-current/10"><X size={18} /></Link>
          </div>
          <div key={i} className="flex flex-1 flex-col overflow-y-auto px-7 pb-8 pt-4" aria-live="polite">
            <span className="sr-only">Kort {i + 1} av {list.length}: {card.label}</span>
            <div className="flex-1" />
            {card.body}
            <div className="flex-[1.4]" />
          </div>
        </section>
        <button onClick={() => go(1)} disabled={i === last} aria-label="Nästa"
          className="hidden h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-0 md:grid">
          <ChevronRight size={20} />
        </button>
      </div>
    </main>
  );
}
