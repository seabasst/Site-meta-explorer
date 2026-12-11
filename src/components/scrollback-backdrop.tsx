import type { CSSProperties } from "react";

// Decorative backdrop for the /scrollback hub: a feed that scrolls backwards (downwards),
// counters that tick up and a 52-week rhythm strip. Mock ads only, no real creatives or data.
// Pure CSS (keyframes in globals.css), so it stays a server component; prefers-reduced-motion freezes it.

type Kind = "photo" | "video" | "sale" | "carousel" | "text";
type Ad = { kind: Kind; week: number; tone: string; label?: string };

const TONES = [
  "linear-gradient(150deg,#ffe4e6,#fda4af)",
  "linear-gradient(150deg,#e7e5e4,#a8a29e)",
  "linear-gradient(150deg,#e0f2fe,#a5b4fc)",
  "linear-gradient(150deg,#dcfce7,#5eead4)",
  "linear-gradient(150deg,#fef3c7,#fdba74)",
  "linear-gradient(150deg,#f5f5f4,#fecdd3)",
];

const KINDS: Kind[] = ["photo", "video", "sale", "photo", "carousel", "text", "video", "photo"];
const SALE = ["REA", "Black Week", "Nyhet", "Sista chansen"];

// Deterministic, so server and client render the same columns.
const column = (seed: number): Ad[] =>
  Array.from({ length: 6 }, (_, i) => {
    const n = seed * 7 + i * 5;
    return { kind: KINDS[n % KINDS.length], week: 52 - ((n * 3) % 52), tone: TONES[n % TONES.length], label: SALE[n % SALE.length] };
  });

function AdCard({ ad }: { ad: Ad }) {
  return (
    <div className="w-[136px] rounded-2xl bg-white p-2.5 shadow-[0_18px_30px_-22px_rgba(28,25,23,0.45)] ring-1 ring-stone-200/80 md:w-[164px] md:p-3">
      <div className="flex items-center gap-2">
        <span className="h-5 w-5 shrink-0 rounded-full" style={{ background: ad.tone }} />
        <div className="min-w-0 flex-1">
          <div className="h-1.5 w-14 rounded-full bg-stone-200" />
          <div className="mt-1 text-[8px] leading-none text-stone-400">Sponsrad</div>
        </div>
        <span className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[8px] font-medium tabular-nums text-stone-500">v.{ad.week}</span>
      </div>
      <div className="mt-2 h-1 w-full rounded-full bg-stone-100" />
      <div className="mt-1 h-1 w-2/3 rounded-full bg-stone-100" />
      <div
        className="relative mt-2.5 flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl"
        style={{ background: ad.kind === "sale" ? "#e11d48" : ad.kind === "text" ? "#1c1917" : ad.tone }}
      >
        {ad.kind === "photo" && <span className="h-1/2 w-1/2 rounded-full bg-white/45" />}
        {ad.kind === "video" && (
          <>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/85">
              <span className="ml-0.5 border-y-[5px] border-l-[8px] border-y-transparent border-l-stone-800" />
            </span>
            <span className="absolute inset-x-2 bottom-2 h-0.5 rounded-full bg-white/40">
              <span className="block h-full w-2/5 rounded-full bg-white" />
            </span>
          </>
        )}
        {ad.kind === "sale" && <span className="px-2 text-center text-[15px] font-semibold leading-tight tracking-[-0.03em] text-white">{ad.label}</span>}
        {ad.kind === "text" && (
          <span className="flex w-3/4 flex-col gap-1.5">
            <span className="h-1.5 w-full rounded-full bg-white/80" />
            <span className="h-1.5 w-4/5 rounded-full bg-white/80" />
            <span className="h-1.5 w-1/2 rounded-full bg-rose-400" />
          </span>
        )}
        {ad.kind === "carousel" && (
          <>
            <span className="absolute inset-y-3 -right-6 w-1/3 rounded-lg bg-white/40" />
            <span className="absolute bottom-2 flex gap-1">
              <span className="h-1 w-1 rounded-full bg-white" />
              <span className="h-1 w-1 rounded-full bg-white/50" />
              <span className="h-1 w-1 rounded-full bg-white/50" />
            </span>
          </>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="h-1.5 w-10 rounded-full bg-stone-200" />
        <span className="rounded-full bg-stone-900 px-2 py-1 text-[8px] font-medium leading-none text-white">Handla nu</span>
      </div>
    </div>
  );
}

// Each column holds its cards twice and slides down by half its height: a seamless loop.
const COLUMNS = [
  { seed: 1, pos: "-left-10 md:left-[2%]", tilt: "-rotate-3", dur: "64s", delay: "0s", show: "" },
  { seed: 2, pos: "md:left-[15%]", tilt: "rotate-2", dur: "50s", delay: "-18s", show: "hidden xl:block" },
  { seed: 3, pos: "md:right-[15%]", tilt: "-rotate-2", dur: "56s", delay: "-31s", show: "hidden xl:block" },
  { seed: 4, pos: "-right-10 md:right-[2%]", tilt: "rotate-3", dur: "70s", delay: "-9s", show: "" },
];

const COUNTERS = [
  { label: "vecka", to: 52, anim: "sb-week 7s cubic-bezier(.3,.7,.2,1) infinite", pos: "left-3 top-[124px] md:left-[7%] md:top-[156px] xl:left-[calc(50%-37rem)] xl:top-[30%]", bob: "0s" },
  { label: "dagar", to: 365, anim: "sb-days 9s cubic-bezier(.3,.7,.2,1) infinite", pos: "right-3 top-[124px] md:right-[7%] md:top-[156px] xl:right-[calc(50%-37rem)] xl:top-[20%]", bob: "-2s" },
  { label: "varumärken", to: 98, anim: "sb-brands 8s cubic-bezier(.3,.7,.2,1) infinite", pos: "hidden xl:block xl:right-[calc(50%-35rem)] xl:top-[44%]", bob: "-4s" },
];

// Decorative heights for the week strip, not data.
const BARS = Array.from({ length: 52 }, (_, i) => 0.25 + (((i * 37) % 23) / 23) * 0.55 + (i % 13 === 8 ? 0.2 : 0));

export function ScrollbackBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none overflow-hidden">
      {/* The feed, rewinding */}
      <div className="absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_60%,transparent_92%)] md:opacity-60">
        {COLUMNS.map((c) => (
          <div key={c.seed} className={`absolute -top-24 ${c.pos} ${c.tilt} ${c.show}`}>
            <div
              className="flex flex-col gap-4 animate-[sb-rewind_var(--d)_linear_infinite] [animation-delay:var(--dl)] will-change-transform motion-reduce:animate-none"
              style={{ "--d": c.dur, "--dl": c.delay } as CSSProperties}
            >
              {[...column(c.seed), ...column(c.seed)].map((ad, i) => (
                <AdCard key={i} ad={ad} />
              ))}
            </div>
          </div>
        ))}
        {/* Keep the middle calm behind the headline */}
        <div className="absolute inset-0 bg-[radial-gradient(38%_42%_at_50%_30%,#FAF9F7_35%,rgba(250,249,247,0)_100%)]" />
      </div>

      {/* Counters ticking up: beside the ghost on small screens, in the gutters on wide ones */}
      {COUNTERS.map((c) => (
        <div
          key={c.label}
          className={`absolute ${c.pos} animate-[ghost-float_5s_ease-in-out_infinite] [animation-delay:var(--b)] motion-reduce:animate-none`}
          style={{ "--b": c.bob } as CSSProperties}
        >
          <div className="flex items-baseline gap-1.5 rounded-2xl bg-white/90 px-3 py-2 md:gap-2 md:px-4 md:py-3 shadow-[0_20px_40px_-24px_rgba(28,25,23,0.4)] ring-1 ring-stone-200/80 backdrop-blur">
            <span className="h-2 w-2 self-center rounded-full bg-rose-600" />
            <span
              className="sb-count min-w-[3ch] text-right text-lg md:text-2xl font-semibold tabular-nums tracking-[-0.04em] text-stone-900"
              style={{ "--sb-n": c.to, animation: c.anim } as CSSProperties}
            />
            <span className="text-[11px] font-medium text-stone-500 md:text-xs">{c.label}</span>
          </div>
        </div>
      ))}

      {/* 52-week rhythm, breathing along the bottom */}
      <div className="absolute inset-x-0 bottom-0 px-4 md:px-10">
        <div className="mx-auto flex h-40 max-w-6xl items-end gap-[3px] md:h-52 md:gap-1.5">
          {BARS.map((h, i) => (
            <span
              key={i}
              className="flex-1 origin-bottom rounded-t-full bg-rose-600/[0.09] animate-[sb-bar_3.6s_ease-in-out_infinite] [animation-delay:var(--dl)] motion-reduce:animate-none"
              style={{ "--dl": `${-i * 0.11}s`, height: `${h * 100}%` } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
