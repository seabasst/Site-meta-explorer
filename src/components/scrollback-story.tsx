'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { Ghost } from '@/app/dashboard/v3/ui';

// The Scrollback story player and card parts, shared by the Facebook Ads and GEO stories.

const CARD_MS = 6500;
const QUIZ_MS = 2200; // how long the answer stays before the next card

export const num = (n: number) => n.toLocaleString('sv-SE');
export const pct = (x: number) => `${Math.round(x * 100)} %`;
const round2 = (n: number) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
// Up to `base` px, but small enough that the longest word fits the card (the story frame is a size container).
// Words break only at plain spaces; numbers use sv-SE no-break spaces, so they stay on one line.
const fit = (text: string, base: number) => {
  const chars = Math.max(...text.split(' ').map((w) => w.length));
  // Full size from an 812px-tall card up; shorter phones scale it down so the card never has to scroll.
  return `min(${base}px, calc((100cqw - 3.5rem) / ${(chars * 0.62).toFixed(2)}), ${(base / 8.12).toFixed(2)}cqh)`;
};

// Number quiz: the real value rounded to two significant figures plus decoys. The factor set is picked from the value
// itself, so the right answer lands in a different slot per brand without Math.random (SSR-safe).
const QUIZ_SETS = [[1, 1.7, 2.6, 4], [0.5, 1, 1.7, 2.8], [0.35, 0.6, 1, 1.7], [0.25, 0.4, 0.65, 1]];
export function numberOptions(n: number) {
  const values = [...new Set(QUIZ_SETS[n % 4].map((f) => round2(Math.max(1, n * f))))];
  return { values, answer: values.indexOf(round2(n)) };
}

// Genome's palette (src/app/dashboard/v3): paper, stone ink, rose and its blush tint. --shape colours the decoration,
// --eyes the ghost's eyes (the card colour).
export const THEMES = {
  ink: 'bg-stone-900 text-[#FAF9F7] [--accent:#fb7185] [--shape:#e11d48] [--eyes:#1c1917] [--muted:rgba(250,249,247,.62)]',
  rose: 'bg-rose-600 text-white [--accent:#ffe4e6] [--shape:#fb7185] [--eyes:#e11d48] [--muted:rgba(255,255,255,.78)]',
  paper: 'bg-[#FAF9F7] text-stone-900 [--accent:#e11d48] [--shape:#ffe4e6] [--eyes:#FAF9F7] [--muted:rgba(28,25,23,.58)]',
  blush: 'bg-[#ffe4e6] text-stone-900 [--accent:#e11d48] [--shape:#fda4af] [--eyes:#ffe4e6] [--muted:rgba(28,25,23,.62)]',
  white: 'bg-white text-stone-900 [--accent:#e11d48] [--shape:#ffe4e6] [--eyes:#ffffff] [--muted:rgba(28,25,23,.58)]',
} as const;

type DecoKind = 'orb' | 'rings' | 'pills' | 'dots' | 'burst' | 'ghost';
// quiz: the card waits for an answer (a <Quiz> in its body) before moving on.
export type Card = { theme: keyof typeof THEMES; deco?: DecoKind; label: string; body: React.ReactNode; quiz?: boolean };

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
export function Count({ to }: { to: number }) {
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

export const Up = ({ i = 0, className = '', children }: { i?: number; className?: string; children: React.ReactNode }) => (
  <div className={`g-up ${className}`} style={{ animationDelay: `${120 + i * 140}ms` }}>{children}</div>
);
export const Kicker = ({ children }: { children: React.ReactNode }) => (
  <Up><div className="text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">{children}</div></Up>
);
export const Big = ({ i, base, text, children }: { i?: number; base: number; text: string; children?: React.ReactNode }) => (
  <Up i={i}><div className="font-black leading-[0.92] tracking-[-0.05em]" style={{ fontSize: fit(text, base) }}>{children ?? text}</div></Up>
);
export const Line = ({ i, children }: { i?: number; children: React.ReactNode }) => (
  <Up i={i}><p className="mt-4 text-[19px] font-medium leading-snug">{children}</p></Up>
);
export const Foot = ({ children }: { children: React.ReactNode }) => (
  <Up i={5} className="pt-6"><p className="text-[13px] leading-relaxed text-[var(--muted)]">{children}</p></Up>
);

// Two bars per row: you in the accent colour, the other side faded.
export function Duel({ rows, rival, you = 'Du' }: { rows: [string, number, number][]; rival: string; you?: string }) {
  return (
    <Up i={3} className="mt-6 space-y-4">
      <div className="flex gap-4 text-[12px] font-semibold">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />{you}</span>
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

// The player keeps one answer per card, so going back shows the answer again.
const QuizCtx = createContext<{ picked?: number; pick: (k: number) => void }>({ pick: () => {} });

// Four buttons; the card waits until one is picked, then shows the right answer and moves on after QUIZ_MS.
export function Quiz({ options, answer, feedback }: { options: string[]; answer: number; feedback?: (picked: number) => string }) {
  const { picked, pick } = useContext(QuizCtx);
  const long = options.some((o) => o.length > 9);
  return (
    <>
      <Up i={2} className="mt-7 grid grid-cols-2 gap-3">
        {options.map((o, k) => (
          <button key={o} onClick={() => picked === undefined && pick(k)} aria-pressed={picked === k}
            disabled={picked !== undefined && k !== answer && k !== picked}
            className={`rounded-2xl py-4 ring-1 transition ${long ? 'px-3 text-[17px] font-bold leading-tight' : 'text-[26px] font-black tracking-[-0.03em]'} ${
              picked === undefined ? 'ring-current/30 hover:bg-current/10 hover:ring-current/70'
              : k === answer ? 'bg-stone-900 text-white ring-stone-900'
              : k === picked ? 'line-through opacity-45 ring-current/30' : 'opacity-30 ring-current/20'}`}>
            {o}
          </button>
        ))}
      </Up>
      {picked !== undefined && <Up><p className="mt-5 text-[22px] font-black tracking-[-0.02em]">
        {feedback ? feedback(picked) : picked === answer ? 'Rätt.' : `Nej, det var ${options[answer]}.`}
      </p></Up>}
    </>
  );
}

// Lead form for the end cards: lands in the same Notion sign-up database as the rest of Genome.
export function Contact({ topic, label, cta, note, after = '' }: { topic: string; label: string; cta: string; note: string; after?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Skriv en giltig e-postadress.'); return; }
    setState('sending'); setError('');
    const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, topic }) }).catch(() => null);
    if (r?.ok) setState('done');
    else { setError('Det gick inte att skicka. Försök igen.'); setState('idle'); }
  }
  if (state === 'done') return (
    <p className="rounded-2xl bg-white/10 px-4 py-4 text-[15px] leading-relaxed">
      Tack. Vi hör av oss till <b>{email.trim()}</b>{after}.
    </p>
  );
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <label htmlFor="c-email" className="text-[13px] font-semibold">{label}</label>
      <input id="c-email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }}
        placeholder="du@foretag.se"
        className="rounded-full bg-white/10 px-5 py-3.5 text-[15px] text-white outline-none ring-1 ring-white/20 transition placeholder:text-white/40 focus:ring-2 focus:ring-rose-400" />
      {error && <p className="text-[13px] text-rose-300" role="alert">{error}</p>}
      <button type="submit" disabled={state === 'sending'}
        className="rounded-full bg-rose-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60">
        {state === 'sending' ? 'Skickar…' : cta}
      </button>
      <p className="text-[12px] text-[var(--muted)]">{note}</p>
    </form>
  );
}

// Instagram-style story: cards advance on a timer, tap left third = back, rest = forward, hold = pause,
// arrows and space on a keyboard. Phone-sized frame on desktop, full screen on mobile.
export function StoryPlayer({ title, tag, closeHref, cards }: { title: string; tag: string; closeHref: string; cards: Card[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const last = cards.length - 1;
  const go = useCallback((n: number) => setI((c) => Math.max(0, Math.min(last, c + n))), [last]);
  const card = cards[i];
  const waiting = !!card.quiz && answers[i] === undefined;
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

  // Links and buttons keep their own clicks.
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
        @container (max-height:640px){.g-fit{zoom:.92}}
        @container (max-height:580px){.g-fit{zoom:.84}}
        @media (prefers-reduced-motion:reduce){.g-up,.g-grow,.g-wide,.g-pop,.g-float{animation:none;opacity:1;transform:none}}
      `}</style>
      <div className="flex items-center gap-4">
        <button onClick={() => go(-1)} disabled={i === 0} aria-label="Föregående"
          className="hidden h-11 w-11 place-items-center rounded-full bg-white text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 disabled:opacity-0 md:grid">
          <ChevronLeft size={20} />
        </button>
        <section
          aria-roledescription="berättelse" aria-label={title}
          onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { setDown(null); setPaused(false); }}
          className={`[container-type:size] relative flex h-[100dvh] w-screen select-none flex-col overflow-hidden transition-colors duration-500 md:h-[min(860px,92dvh)] md:w-auto md:aspect-[9/16] md:rounded-[32px] md:shadow-[0_30px_80px_-20px_rgba(28,25,23,0.35)] md:ring-1 md:ring-stone-200/60 ${THEMES[card.theme]}`}
        >
          {card.deco && <Deco key={`deco-${i}`} kind={card.deco} />}
          <div className="relative z-10 flex gap-1 px-4 pt-4">
            {cards.map((_, j) => (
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
            <span className="text-[var(--muted)]">{tag}</span>
            <span className="flex-1" />
            {i < last && (
              <button onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Spela' : 'Pausa'} className="rounded-full p-2 transition hover:bg-current/10">
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <Link href={closeHref} aria-label="Stäng" className="rounded-full p-2 transition hover:bg-current/10"><X size={18} /></Link>
          </div>
          <div key={i} className="g-fit relative z-10 flex flex-1 flex-col overflow-y-auto px-7 pb-8 pt-4" aria-live="polite">
            <span className="sr-only">Kort {i + 1} av {cards.length}: {card.label}</span>
            <div className="flex-1" />
            <QuizCtx.Provider value={{ picked: answers[i], pick: (k) => setAnswers((a) => ({ ...a, [i]: k })) }}>
              {card.body}
            </QuizCtx.Provider>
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
