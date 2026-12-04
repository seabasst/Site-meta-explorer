'use client';

import Link from 'next/link';
import { Big, type Card, Contact, Count, Duel, Foot, Kicker, Line, numberOptions, num, pct, Quiz, StoryPlayer, Up } from '@/components/scrollback-story';
import type { GeoBrand } from './brands';

// GEO Scrollback per brand: Google AI Overviews mentions from DataForSEO LLM Mentions (Sweden, Swedish), see brands.ts.
// Every claim on the cards is computed from those figures, so a brand that trails its rival gets trailing copy.

const x = (r: number) => `${r.toLocaleString('sv-SE', { maximumFractionDigits: 1 })}×`;
const big = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} milj.` : num(n));
// First folder of a page path, skipping locale segments like /se/sv/.
const folder = (url: string) => new URL(url).pathname.split('/').filter((p) => p && !/^[a-z]{2}(-[a-z]{2})?$/i.test(p))[0];
const WORDS = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio'];
const word = (n: number) => WORDS[n] ?? num(n);
const byName = (a: [string, number], b: [string, number]) => a[0].localeCompare(b[0], 'sv');

function Ranking({ rows, you }: { rows: [string, number][]; you: string }) {
  const max = Math.max(...rows.map(([, v]) => v));
  return (
    <Up i={2} className="mt-6 space-y-2.5">
      {rows.map(([name, v], k) => {
        const me = name === you;
        return (
          <div key={name} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 text-[14px]">
            <span className={`truncate ${me ? 'font-bold text-[var(--accent)]' : 'font-medium'}`}>{name}</span>
            <div className="h-3 rounded-full bg-current/10">
              <div className="g-wide h-full rounded-full" style={{ width: `${(v / max) * 100}%`, animationDelay: `${400 + k * 70}ms`,
                background: me ? 'var(--accent)' : 'currentColor', opacity: me ? 1 : 0.35 }} />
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

function cards(b: GeoBrand): Card[] {
  const q = numberOptions(b.mentions);
  const sov = [...b.sov].sort((p, r) => r[1] - p[1]);
  const others = sov.filter(([n]) => n !== b.name);
  const [rival, rivalN] = others[0];
  const rank = sov.findIndex(([n]) => n === b.name) + 1;
  const lead = rank === 1;
  const ratio = lead ? b.mentions / rivalN : rivalN / b.mentions;
  const share = b.mentions / sov.reduce((s, [, n]) => s + n, 0);
  const topThree = others.slice(0, 3).reduce((s, [, n]) => s + n, 0);

  const rivalOpts = others.slice(0, 4).sort(byName).map(([n]) => n);
  const pages = [...b.pages].sort((p, r) => r.mentions - p.mentions);
  const top = pages[0];
  const pageOpts = pages.slice(0, 4).map((p) => p.label).sort((p, r) => p.localeCompare(r, 'sv'));
  const folders = pages.map((p) => folder(p.url));
  const dir = folders.sort((p, r) => folders.filter((f) => f === r).length - folders.filter((f) => f === p).length)[0];
  const inDir = pages.filter((p) => folder(p.url) === dir).length;

  return [
    { theme: 'ink', deco: 'ghost', label: 'Intro', body: <>
      <Kicker>GEO Scrollback 2026</Kicker>
      <Line>Ert år i AI-svaren,</Line>
      <Big i={1} base={92} text={b.name} />
      <Line i={2}>så ofta Google AI valde er som källa.</Line>
      <Foot>Sverige, på svenska. Google AI Overviews, mätt {b.measured}. Tryck för att fortsätta.</Foot>
    </> },

    { theme: 'blush', label: 'Gissa', quiz: true, body: <>
      <Kicker>Gissa först</Kicker>
      <Big i={1} base={60} text="Hur många gånger citerade Google AI er?" />
      <Quiz options={q.values.map(num)} answer={q.answer}
        feedback={(k) => k === q.answer ? 'Rätt. Ni har koll.' : `Nej, det var ${q.values[k] < q.values[q.answer] ? 'fler' : 'färre'}.`} />
      <Foot>Alternativen är avrundade. Det exakta antalet kommer på nästa kort.</Foot>
    </> },

    { theme: 'rose', deco: 'pills', label: 'Omnämnanden', body: <>
      <Kicker>Omnämnanden</Kicker>
      <Line>Google AI citerade er</Line>
      <Big i={1} base={112} text={num(b.mentions)}><Count to={b.mentions} /></Big>
      <Line i={2}>gånger. {lead && b.mentions > topThree ? 'Mer än era tre närmaste konkurrenter tillsammans.'
        : lead ? 'Fler än någon av era konkurrenter.' : `Plats ${rank} av ${sov.length} bland er och era konkurrenter.`}</Line>
      <Foot>ChatGPT: data saknas än.</Foot>
    </> },

    { theme: 'paper', deco: 'dots', label: 'Räckvidd', body: <>
      <Kicker>Räckvidd</Kicker>
      <Line>Bakom omnämnandena låg</Line>
      <Big i={1} base={104} text={big(b.aiSearchVolume)} />
      <Line i={2}>sökningar i månaden på frågor där Google AI citerade er.</Line>
      <Foot>AI-sökvolym per månad, summerad över frågorna.</Foot>
    </> },

    { theme: 'blush', label: 'Gissa rivalen', quiz: true, body: <>
      <Kicker>Gissa igen</Kicker>
      <Big i={1} base={60} text={lead ? 'Vem kom närmast er i AI?' : 'Vem fick flest omnämnanden i er bransch?'} />
      <Quiz options={rivalOpts} answer={rivalOpts.indexOf(rival)}
        feedback={(k) => `${rivalOpts[k] === rival ? 'Rätt.' : 'Nej, det var'} ${rival}, med ${num(rivalN)} omnämnanden.`} />
      <Foot>Totala omnämnanden i Google AI Overviews, Sverige, på svenska.</Foot>
    </> },

    { theme: 'white', label: 'Share of voice', body: <>
      <Kicker>Branschen</Kicker>
      <Big i={1} base={64} text={lead ? `Ni leder ${b.category} i AI.` : `${rival} leder ${b.category} i AI.`} />
      <Ranking rows={sov} you={b.name} />
      <Foot>Totala omnämnanden i Google AI Overviews, Sverige, på svenska, för er och {word(sov.length - 1)} konkurrenter.</Foot>
    </> },

    { theme: 'ink', deco: 'burst', label: 'Duellen', body: <>
      <Kicker>Ni mot {rival}</Kicker>
      <Big i={1} base={112} text={x(ratio)} />
      <Line i={2}>{lead ? 'fler omnämnanden än er närmaste konkurrent.' : `fler omnämnanden för ${rival} än för er.`}</Line>
      <Duel you="Ni" rival={rival} rows={[['Omnämnanden i Google AI', b.mentions, rivalN]]} />
      <Foot>Totala omnämnanden i Google AI Overviews, Sverige, på svenska.</Foot>
    </> },

    { theme: 'paper', label: 'Gissa sidan', quiz: true, body: <>
      <Kicker>Sista frågan</Kicker>
      <Big i={1} base={60} text="Vilken av era sidor citerade AI mest?" />
      <Quiz options={pageOpts} answer={pageOpts.indexOf(top.label)}
        feedback={(k) => pageOpts[k] === top.label ? `Rätt. ${top.label} vann.` : `Nej, det var ${top.label}.`} />
      <Foot>Alla fyra finns bland era {word(pages.length)} mest citerade sidor.</Foot>
    </> },

    { theme: 'rose', deco: 'rings', label: 'Vinnarsidan', body: <>
      <Kicker>Vinnarsidan</Kicker>
      <Big i={1} base={72} text={top.label} />
      <Line i={2}>Sidan som Google AI citerade oftast.</Line>
      <Tiles tiles={[['AI-omnämnanden', num(top.mentions)], ['AI-sökvolym per månad', num(top.aiSv)]]} />
      <Foot>{top.url.replace(/^https?:\/\/(www\.)?/, '')}</Foot>
    </> },

    ...(inDir >= 3 ? [{ theme: 'paper', label: 'Vallen', body: <>
      <Kicker>Er vall</Kicker>
      <Big i={1} base={88} text={`/${dir}/`} />
      <Line i={2}>{word(inDir).replace(/^./, (c) => c.toUpperCase())} av era {word(pages.length)} mest AI-citerade sidor ligger där.</Line>
      <Up i={3} className="mt-5 divide-y divide-current/10">
        {[...pages].sort((p, r) => r.aiSv - p.aiSv).slice(0, 5).map((p) => (
          <div key={p.url} className="flex items-center justify-between gap-4 py-2.5">
            <span className="truncate text-[14px] font-medium">{p.label}</span>
            <span className="text-[17px] font-black tracking-[-0.02em] text-[var(--accent)]">{num(p.aiSv)}</span>
          </div>
        ))}
      </Up>
      <Foot>AI-sökvolym per månad och sida, de fem största.</Foot>
    </> } as Card] : []),

    { theme: 'blush', deco: 'pills', label: 'Ert 2026', body: <>
      <Kicker>Ert 2026</Kicker>
      <Big i={1} base={56} text={b.name} />
      <Up i={2}><div className="mt-2 text-[26px] font-black tracking-[-0.03em] text-[var(--accent)]">{lead ? 'AI:ns förstaval' : `Plats ${rank} i AI`}</div></Up>
      <Tiles tiles={[['AI-omnämnanden', num(b.mentions)], ['Sökvolym bakom', big(b.aiSearchVolume)], ['Share of voice', pct(share)],
        [lead ? `Mot ${rival}` : `${rival} mot er`, x(ratio)], ['Vinnarsidan', top.label], ['Plats', `${rank} av ${sov.length}`]]} />
      <Foot>Källa: DataForSEO LLM Mentions, Google AI Overviews.</Foot>
    </> },

    { theme: 'ink', label: 'Slut', body: <>
      <Kicker>Levererad av KiriMedia</Kicker>
      <Big i={1} base={60} text="Vill ni se ert eget år i AI?" />
      <Line i={2}>Vi tar fram en GEO Scrollback för ert märke: omnämnanden i Google AI, share of voice mot konkurrenterna och sidorna som AI litar på.</Line>
      <Up i={3} className="relative z-10 mt-7 flex flex-col gap-3">
        <Contact topic={`GEO Scrollback: förfrågan från ${b.name}-sidan`} label="Din e-post, så hör vi av oss" cta="Jag vill ha vår GEO Scrollback"
          note="Vi använder adressen bara för att höra av oss om er GEO Scrollback." />
        <Link href="/geo-scrollback" className="text-center text-[14px] text-[var(--muted)] underline underline-offset-4">Se alla GEO Scrollbacks</Link>
      </Up>
      <Foot>GEO Pulse · Sverige · 2026. Källa: DataForSEO LLM Mentions, Google AI Overviews, mätt {b.measured}.</Foot>
    </> },
  ];
}

export function GeoStory({ b }: { b: GeoBrand }) {
  return <StoryPlayer title={`GEO Scrollback 2026 för ${b.name}`} tag="GEO 2026" closeHref="/geo-scrollback" cards={cards(b)} />;
}
