'use client';

import Link from 'next/link';
import { Big, type Card, Contact, Count, Duel, Foot, Kicker, Line, numberOptions, num, Quiz, StoryPlayer, Up } from '@/components/scrollback-story';

// Blomsterlandet GEO demo: Google AI Overviews mentions from DataForSEO LLM Mentions, measured 3 Dec 2026.
// The figures are the ones the first GEO Scrollback page carried; there is no data pipeline behind them yet.
const BRAND = 'Blomsterlandet';
const MENTIONS = 9657;
const SOV: [string, number][] = [
  ['Blomsterlandet', 9657], ['Plantagen', 2895], ['Odla.nu', 2251], ['Wexthuset', 1764],
  ['Granngården', 1633], ['Hasselfors Garden', 1561], ['Bygghemma', 1110], ['Impecta', 988],
];
// Monthly AI search volume per page under /tips-rad/.
const PAGES: [string, number][] = [
  ['/pelargon-skotselrad/', 38460], ['/overvintra-pelargoner/', 25190], ['/odla-gurka/', 23860],
  ['/jordgubbar-odla-sjalv/', 22250], ['/satta-potatis/', 21970],
];

function Ranking({ rows }: { rows: [string, number][] }) {
  const max = Math.max(...rows.map(([, v]) => v));
  return (
    <Up i={2} className="mt-6 space-y-2.5">
      {rows.map(([name, v], k) => {
        const you = name === BRAND;
        return (
          <div key={name} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 text-[14px]">
            <span className={`truncate ${you ? 'font-bold text-[var(--accent)]' : 'font-medium'}`}>{name}</span>
            <div className="h-3 rounded-full bg-current/10">
              <div className="g-wide h-full rounded-full" style={{ width: `${(v / max) * 100}%`, animationDelay: `${400 + k * 70}ms`,
                background: you ? 'var(--accent)' : 'currentColor', opacity: you ? 1 : 0.35 }} />
            </div>
            <span className="text-[13px] font-semibold tabular-nums">{num(v)}</span>
          </div>
        );
      })}
    </Up>
  );
}

const Tiles = ({ i = 3, tiles }: { i?: number; tiles: [string, string][] }) => (
  <Up i={i} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
    {tiles.map(([k, v]) => (
      <div key={k}>
        <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{k}</div>
        <div className="mt-1 text-[22px] font-black leading-tight tracking-[-0.03em]">{v}</div>
      </div>
    ))}
  </Up>
);

function cards(): Card[] {
  const q = numberOptions(MENTIONS);
  return [
    { theme: 'ink', deco: 'ghost', label: 'Intro', body: <>
      <Kicker>GEO Scrollback 2026</Kicker>
      <Line>Ert år i AI-svaren,</Line>
      <Big i={1} base={92} text={BRAND} />
      <Line i={2}>så ofta Google AI valde er som källa.</Line>
      <Foot>Sverige, på svenska. Google AI Overviews, mätt 3 december 2026. Tryck för att fortsätta.</Foot>
    </> },

    { theme: 'blush', label: 'Gissa', quiz: true, body: <>
      <Kicker>Gissa först</Kicker>
      <Big i={1} base={60} text="Hur många gånger citerade Google AI er i år?" />
      <Quiz options={q.values.map(num)} answer={q.answer}
        feedback={(k) => k === q.answer ? 'Rätt. Ni har koll.' : `Nej, det var ${q.values[k] < q.values[q.answer] ? 'fler' : 'färre'}.`} />
      <Foot>Alternativen är avrundade. Det exakta antalet kommer på nästa kort.</Foot>
    </> },

    { theme: 'rose', deco: 'pills', label: 'Omnämnanden', body: <>
      <Kicker>Omnämnanden</Kicker>
      <Line>Google AI citerade er</Line>
      <Big i={1} base={112} text={num(MENTIONS)}><Count to={MENTIONS} /></Big>
      <Line i={2}>gånger. Mer än era tre närmaste konkurrenter tillsammans.</Line>
      <Foot>ChatGPT: data saknas än.</Foot>
    </> },

    { theme: 'paper', deco: 'dots', label: 'Räckvidd', body: <>
      <Kicker>Räckvidd</Kicker>
      <Line>Bakom omnämnandena låg</Line>
      <Big i={1} base={104} text="3,3 milj." />
      <Line i={2}>svenska sökningar där Google valde att visa ett AI-svar. Ni syntes i var och en av dem.</Line>
      <Foot>AI Search Volume, ackumulerat 2026.</Foot>
    </> },

    { theme: 'blush', label: 'Gissa rivalen', quiz: true, body: <>
      <Kicker>Gissa igen</Kicker>
      <Big i={1} base={60} text="Vem kom närmast er i AI?" />
      <Quiz options={['Granngården', 'Plantagen', 'Wexthuset', 'Odla.nu']} answer={1}
        feedback={(k) => `${k === 1 ? 'Rätt.' : 'Nej, det var'} Plantagen, med ${num(2895)} omnämnanden.`} />
      <Foot>Räknat på trädgårds-, odlings- och växtfrågor på svenska.</Foot>
    </> },

    { theme: 'white', label: 'Share of voice', body: <>
      <Kicker>Vertikalen</Kicker>
      <Big i={1} base={64} text="Ni äger svensk trädgård i AI." />
      <Ranking rows={SOV} />
      <Foot>Omnämnanden när Google AI svarar på trädgårds-, odlings- och växtfrågor på svenska.</Foot>
    </> },

    { theme: 'ink', deco: 'burst', label: 'Duellen', body: <>
      <Kicker>Ni mot Plantagen</Kicker>
      <Big i={1} base={112} text="3,3×" />
      <Line i={2}>fler omnämnanden än er närmaste konkurrent.</Line>
      <Duel you="Ni" rival="Plantagen" rows={[['Omnämnanden i Google AI', MENTIONS, 2895]]} />
      <Foot>Året då {BRAND} blev AI:ns förstaval i svensk trädgårdshandel.</Foot>
    </> },

    { theme: 'paper', label: 'Gissa sidan', quiz: true, body: <>
      <Kicker>Sista frågan</Kicker>
      <Big i={1} base={60} text="Vilken av era sidor citerade AI mest?" />
      <Quiz options={['Odla gurka', 'Pelargonskötsel', 'Sätta potatis', 'Orkidéskötsel']} answer={1}
        feedback={(k) => k === 1 ? 'Rätt. Pelargonen vann.' : 'Nej, det var pelargonguiden.'} />
      <Foot>Alla fyra finns bland era tio mest citerade sidor.</Foot>
    </> },

    { theme: 'rose', deco: 'rings', label: 'Vinnarsidan', body: <>
      <Kicker>Vinnarsidan</Kicker>
      <Big i={1} base={72} text="Pelargonen räddade året." />
      <Line i={2}>En enda skötselguide stod för mer AI-synlighet än hela Wexthusets 2026-produktion.</Line>
      <Tiles tiles={[['AI-omnämnanden', '64'], ['AI-sökvolym per månad', num(38460)], ['Mest citerade URL', '#1']]} />
      <Foot>blomsterlandet.se/tips-rad/tradgard/sommarblommor/pelargon-skotselrad/</Foot>
    </> },

    { theme: 'paper', label: 'Vallen', body: <>
      <Kicker>Er vall</Kicker>
      <Big i={1} base={88} text="/tips-rad/" />
      <Line i={2}>Nio av era tio mest AI-citerade sidor ligger där. Rådgivande innehåll som AI litar på.</Line>
      <Up i={3} className="mt-5 divide-y divide-current/10">
        {PAGES.map(([slug, v]) => (
          <div key={slug} className="flex items-center justify-between gap-4 py-2.5">
            <span className="truncate font-mono text-[13px]">{slug}</span>
            <span className="text-[17px] font-black tracking-[-0.02em] text-[var(--accent)]">{num(v)}</span>
          </div>
        ))}
      </Up>
      <Foot>AI-sökvolym per månad och sida, de fem största.</Foot>
    </> },

    { theme: 'blush', deco: 'pills', label: 'Ert 2026', body: <>
      <Kicker>Ert 2026</Kicker>
      <Big i={1} base={56} text={BRAND} />
      <Up i={2}><div className="mt-2 text-[26px] font-black tracking-[-0.03em] text-[var(--accent)]">AI:ns förstaval</div></Up>
      <Tiles tiles={[['AI-omnämnanden', num(MENTIONS)], ['Sökvolym bakom', '3,3 milj.'], ['Share of voice', 'cirka 40 %'],
        ['Mot Plantagen', '3,3×'], ['Vinnarsidan', 'Pelargonskötsel'], ['Er vall', '/tips-rad/']]} />
      <Foot>Ni har gjort året. AI har märkt det. Källa: DataForSEO LLM Mentions.</Foot>
    </> },

    { theme: 'ink', label: 'Slut', body: <>
      <Kicker>Levererad av KiriMedia</Kicker>
      <Big i={1} base={60} text="Vill ni se ert eget år i AI?" />
      <Line i={2}>Vi tar fram en GEO Scrollback för ert märke: omnämnanden i Google AI, share of voice mot konkurrenterna och sidorna som AI litar på.</Line>
      <Up i={3} className="relative z-10 mt-7 flex flex-col gap-3">
        <Contact topic={`GEO Scrollback: förfrågan från ${BRAND}-demon`} label="Din e-post, så hör vi av oss" cta="Jag vill ha vår GEO Scrollback"
          note="Vi använder adressen bara för att höra av oss om er GEO Scrollback." />
        <Link href="/scrollback" className="text-center text-[14px] text-[var(--muted)] underline underline-offset-4">Se alla Scrollbacks</Link>
      </Up>
      <Foot>GEO Pulse · Sverige · 2026. Källa: DataForSEO LLM Mentions, Google AI Overviews, mätt 3 december 2026.</Foot>
    </> },
  ];
}

export function GeoStory() {
  return <StoryPlayer title={`GEO Scrollback 2026 för ${BRAND}`} tag="GEO 2026" closeHref="/scrollback" cards={cards()} />;
}
