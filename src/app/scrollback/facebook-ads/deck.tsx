"use client";

import { useEffect, useRef } from "react";

export type DeckData = {
  brand: { pageName: string; country: string | null };
  totalAds: number;
  activeAds: number;
  firstDate: string;
  lastDate: string;
  formatMix: { format: string; count: number; pct: number }[];
  platforms: { name: string; count: number; pct: number }[];
  monthly: { month: string; count: number }[];
  busiestDay: { date: string; count: number } | null;
  topAd: { body: string | null; title: string | null; reach: number | null; format: string | null; startDate: string | null } | null;
  longestAd: { body: string | null; days: number | null; startDate: string | null; format: string | null } | null;
  totalReach: number;
  avgDuration: number;
};

const fmt = (n: number) => n.toLocaleString("sv-SE").replace(/,/g, " ");
const fmtDate = (s: string) => new Date(s).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" });

export function ScrollbackDeck({ data }: { data: DeckData }) {
  const deckRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const deck = deckRef.current;
    const dotsNav = dotsRef.current;
    if (!deck || !dotsNav) return;
    const cards = Array.from(deck.querySelectorAll<HTMLElement>(".card"));
    dotsNav.innerHTML = "";
    cards.forEach((card, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", card.dataset.label || `Sektion ${i + 1}`);
      b.addEventListener("click", () => card.scrollIntoView({ behavior: "smooth" }));
      dotsNav.appendChild(b);
    });
    const dots = Array.from(dotsNav.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        const i = cards.indexOf(e.target as HTMLElement);
        if (e.isIntersecting && e.intersectionRatio > 0.5) {
          e.target.classList.add("in-view");
          dots.forEach((d, j) => d.classList.toggle("active", j === i));
        }
      }),
      { threshold: [0, 0.5, 1] }
    );
    cards.forEach((c) => io.observe(c));
    cards[0]?.classList.add("in-view");
    dots[0]?.classList.add("active");
    const onKey = (e: KeyboardEvent) => {
      const curr = cards.findIndex((c) => {
        const r = c.getBoundingClientRect();
        return r.top >= -10 && r.top < window.innerHeight / 2;
      });
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        cards[Math.min(curr + 1, cards.length - 1)]?.scrollIntoView({ behavior: "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        cards[Math.max(curr - 1, 0)]?.scrollIntoView({ behavior: "smooth" });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); io.disconnect(); };
  }, []);

  const maxMonthly = Math.max(...data.monthly.map((m) => m.count), 1);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="deck" ref={deckRef}>
        {/* 1. HERO */}
        <section className="card hero" data-label="Start">
          <div className="orbs" aria-hidden="true">
            <div className="orb orb-1" />
            <div className="orb orb-2" />
          </div>
          <div className="inner">
            <div className="eyebrow-chip reveal">
              <span className="dot" /> Scrollback · Facebook Ads
            </div>
            <h1 className="hero-h1 reveal">
              <span className="brand">{data.brand.pageName}</span>
              <span className="italic-accent">Scrollback.</span>
            </h1>
            <div className="meta reveal">
              <span><strong>Marknad</strong>{data.brand.country || "Global"}</span>
              <span><strong>Period</strong>{fmtDate(data.firstDate)} → {fmtDate(data.lastDate)}</span>
              <span><strong>Källa</strong>Meta Ad Library</span>
            </div>
          </div>
          <div className="scroll-hint">Scroll ↓</div>
        </section>

        {/* 2. TOTAL ADS */}
        <section className="card chapter" data-label="Antal annonser">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 01 · Produktion</div>
            <h2 className="headline reveal">Ni har släppt</h2>
            <p className="bignum accent-blue reveal">{fmt(data.totalAds)}</p>
            <p className="sub reveal">
              annonser totalt i Meta Ad Library.{" "}
              <strong style={{ color: "var(--accent)" }}>{fmt(data.activeAds)}</strong> av dem lever just nu.
            </p>
          </div>
        </section>

        {/* 3. REACH */}
        {data.totalReach > 0 && (
          <section className="card chapter-light" data-label="Räckvidd">
            <div className="inner">
              <div className="eyebrow reveal"><span className="dot" />Kapitel 02 · Räckvidd</div>
              <h2 className="headline reveal">Tillsammans har de nått</h2>
              <p className="bignum reveal">
                {data.totalReach >= 1_000_000
                  ? `${(data.totalReach / 1_000_000).toFixed(1)}M`
                  : fmt(data.totalReach)}
              </p>
              <p className="sub reveal">
                användare, enligt Metas egen uppskattning. En genomsnittlig annons bodde {Math.round(data.avgDuration)} dagar i flödet.
              </p>
            </div>
          </section>
        )}

        {/* 4. MONTHLY */}
        <section className="card chapter" data-label="Månadsrytm">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 03 · Rytmen</div>
            <h2 className="headline reveal">Så såg produktionsåret ut.</h2>
            <p className="sub reveal">Antal nya annonser per månad. Toppar och dalar berättar när ni verkligen jobbade.</p>
            <div className="chart reveal" role="img" aria-label="Månadsvis annonsvolym">
              {data.monthly.map((m) => (
                <div key={m.month} className="col" title={`${m.month}: ${m.count}`}>
                  <div className="bar" style={{ height: `${(m.count / maxMonthly) * 100}%` }} />
                  <span className="label">{m.month.slice(5)}</span>
                </div>
              ))}
            </div>
            <p className="chart-foot reveal">
              Första: <strong>{data.monthly[0]?.month}</strong> · Topp: <strong>{data.monthly.reduce((a, b) => (b.count > a.count ? b : a), data.monthly[0])?.month}</strong>
            </p>
          </div>
        </section>

        {/* 5. BUSIEST DAY */}
        {data.busiestDay && (
          <section className="card chapter-highlight" data-label="Toppdag">
            <div className="inner">
              <div className="eyebrow reveal"><span className="dot" />Kapitel 04 · Toppdagen</div>
              <h2 className="headline reveal">Ert hårdaste jobb på en dag:</h2>
              <p className="bignum accent reveal">{fmt(data.busiestDay.count)}</p>
              <p className="sub reveal">
                nya annonser släpptes den <strong style={{ color: "var(--white)" }}>{fmtDate(data.busiestDay.date)}</strong>.
                En sån dag växer inget organiskt. Det är exekvering.
              </p>
            </div>
          </section>
        )}

        {/* 6. FORMATS */}
        <section className="card chapter" data-label="Format">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 05 · Format</div>
            <h2 className="headline reveal">Ert favoritformat:</h2>
            <div className="format-split reveal">
              {data.formatMix.map((f) => (
                <div key={f.format} className="format-tile">
                  <div className="format-name">{f.format}</div>
                  <div className="format-pct">{f.pct}%</div>
                  <div className="format-bar"><div style={{ width: `${f.pct}%` }} /></div>
                  <div className="format-n">{fmt(f.count)} annonser</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PLATFORMS */}
        <section className="card chapter" data-label="Plattformar">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 06 · Plattformar</div>
            <h2 className="headline reveal">
              Var annonserna <em>levde</em>.
            </h2>
            <p className="sub reveal">Andel av era annonser som targetats mot respektive placement.</p>
            <div className="plat-list reveal">
              {data.platforms.map((p) => (
                <div key={p.name} className="plat-row">
                  <div className="plat-name">{p.name}</div>
                  <div className="plat-bar"><div className="fill" style={{ width: `${p.pct}%` }} /></div>
                  <div className="plat-val">{p.pct}%</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. TOP AD */}
        {data.topAd && data.topAd.reach && (
          <section className="card chapter-highlight" data-label="Toppannonsen">
            <div className="inner">
              <div className="eyebrow reveal"><span className="dot" />Kapitel 07 · Toppannonsen</div>
              <h2 className="headline reveal">En annons slog alla andra.</h2>
              <div className="ad-card reveal">
                <div className="ad-meta">
                  <span className="badge">{data.topAd.format}</span>
                  <span className="badge">{data.topAd.startDate ? fmtDate(data.topAd.startDate) : ""}</span>
                </div>
                {data.topAd.title && <div className="ad-title">{data.topAd.title}</div>}
                {data.topAd.body && <div className="ad-body">"{data.topAd.body.slice(0, 220)}{data.topAd.body.length > 220 ? "…" : ""}"</div>}
                <div className="ad-reach">
                  <strong>{fmt(data.topAd.reach)}</strong>
                  <span>beräknad räckvidd</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 9. LONGEST */}
        {data.longestAd && data.longestAd.days && data.longestAd.days > 30 && (
          <section className="card chapter" data-label="Långkörare">
            <div className="inner">
              <div className="eyebrow reveal"><span className="dot" />Kapitel 08 · Långköraren</div>
              <h2 className="headline reveal">Er trotjänare.</h2>
              <p className="bignum accent reveal">{fmt(data.longestAd.days)}</p>
              <p className="sub reveal">
                dagar i flödet. Från <strong style={{ color: "var(--white)" }}>{data.longestAd.startDate && fmtDate(data.longestAd.startDate)}</strong>.
                {data.longestAd.body && <> Den sa: <em style={{ color: "var(--blue-light)" }}>"{data.longestAd.body.slice(0, 140)}{data.longestAd.body.length > 140 ? "…" : ""}"</em></>}
              </p>
            </div>
          </section>
        )}

        {/* 10. OUTRO */}
        <section className="card chapter" data-label="Sammanfattning">
          <div className="orbs" aria-hidden="true">
            <div className="orb orb-3" />
          </div>
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Avslut</div>
            <h2 className="headline reveal outro-h">
              Det här var <em>{data.brand.pageName}</em> i Meta.
            </h2>
            <div className="summary reveal">
              <div><strong>{fmt(data.totalAds)}</strong><span>Annonser släppta</span></div>
              {data.totalReach > 0 && <div><strong>{(data.totalReach / 1_000_000).toFixed(1)}M</strong><span>Räckvidd</span></div>}
              <div><strong>{data.formatMix[0]?.pct}%</strong><span>{data.formatMix[0]?.format}</span></div>
              {data.busiestDay && <div><strong>{data.busiestDay.count}</strong><span>På tuffaste dagen</span></div>}
            </div>
            <div className="footer reveal">
              <span>Meta Ad Library · {data.brand.country || "Global"} · GEO Pulse</span>
              <span className="kiri">Levererad av KiriMedia</span>
            </div>
          </div>
        </section>
      </div>
      <nav className="dots" ref={dotsRef} aria-label="Sektioner" />
    </>
  );
}

const CSS = `
:root {
  --bg: #101322;
  --bg-lift: #151a2e;
  --bg-light: #f6f6f8;
  --blue: #1235e2;
  --blue-light: #5B8DEF;
  --accent: #f59e0b;
  --white: #ffffff;
  --muted: #94a3b8;
  --dim: #64748b;
  --line: rgba(255, 255, 255, 0.08);
  --line-strong: rgba(255, 255, 255, 0.14);
  color-scheme: dark;
}
html, body { background: var(--bg); margin: 0; padding: 0; }
body { color: var(--white); font-family: 'DM Sans', system-ui, sans-serif; -webkit-font-smoothing: antialiased; line-height: 1.5; overflow: hidden; }
* { box-sizing: border-box; }

.deck { scroll-snap-type: y mandatory; overflow-y: auto; height: 100vh; scroll-behavior: smooth; }
.card {
  scroll-snap-align: start; scroll-snap-stop: always;
  min-height: 100vh;
  display: flex; flex-direction: column; justify-content: center;
  position: relative;
  padding-block: 4rem;
  padding-left: max(24px, env(safe-area-inset-left, 0px));
  padding-right: max(24px, env(safe-area-inset-right, 0px));
  overflow: hidden;
}
.inner { width: 100%; max-width: 1080px; margin: 0 auto; position: relative; z-index: 2; }

.orbs { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.orb { position: absolute; border-radius: 50%; filter: blur(100px); }
.orb-1 { top: -20%; left: -10%; width: 600px; height: 600px; background: rgba(18, 53, 226, 0.12); }
.orb-2 { bottom: -30%; right: -5%; width: 500px; height: 500px; background: rgba(18, 53, 226, 0.08); }
.orb-3 { top: 20%; right: 10%; width: 400px; height: 400px; background: rgba(245, 158, 11, 0.08); }

.eyebrow {
  font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase;
  color: var(--muted); font-weight: 600; margin-bottom: 1.5rem;
}
.eyebrow .dot {
  display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  background: var(--blue); margin-right: 0.6rem; vertical-align: middle;
}
.eyebrow-chip {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.4rem 0.85rem; border-radius: 999px;
  font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; font-weight: 500;
  color: var(--blue); background: rgba(18, 53, 226, 0.1); border: 1px solid rgba(18, 53, 226, 0.25);
  margin-bottom: 2rem;
}
.eyebrow-chip .dot {
  width: 6px; height: 6px; border-radius: 50%; background: var(--blue);
  animation: pulse-dot 2s ease-in-out infinite;
}
@keyframes pulse-dot { 50% { opacity: 0.4; } }

.bignum {
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400; font-style: italic;
  font-size: clamp(5rem, 22vw, 14rem);
  line-height: 0.88; letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums; color: var(--white); margin: 0;
}
.bignum.accent-blue { color: var(--blue-light); }
.bignum.accent { color: var(--accent); }

.headline {
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400; font-style: italic;
  font-size: clamp(2.2rem, 5.5vw, 4rem);
  line-height: 0.95; letter-spacing: -0.02em;
  margin: 0 0 1.5rem; text-wrap: balance; color: var(--white);
}
.headline em { font-style: italic; color: var(--blue-light); }

.sub {
  font-size: clamp(1rem, 1.4vw, 1.15rem);
  color: var(--muted); max-width: 48ch; margin: 1.5rem 0 0; line-height: 1.6;
}

.hero { background: var(--bg); padding-top: 6rem; }
.hero-h1 {
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400;
  font-size: clamp(3rem, 11vw, 8rem);
  line-height: 0.9; letter-spacing: -0.03em; margin: 0;
}
.hero-h1 .brand { display: block; color: var(--white); font-style: normal; }
.hero-h1 .italic-accent { display: block; color: var(--blue); font-style: italic; margin-top: 0.1em; }
.hero .meta {
  display: flex; gap: 2rem; flex-wrap: wrap;
  margin-top: 3rem; padding-top: 1.5rem;
  border-top: 1px solid var(--line);
  color: var(--muted); font-size: 0.85rem;
}
.hero .meta span strong {
  display: block; color: var(--white);
  font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase;
  margin-bottom: 0.25rem; font-weight: 600;
}
.scroll-hint {
  position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%);
  font-size: 10px; letter-spacing: 0.25em; text-transform: uppercase;
  color: var(--dim); animation: nudge 2s ease-in-out infinite; z-index: 3;
}
@keyframes nudge {
  0%, 100% { opacity: 0.4; transform: translate(-50%, 0); }
  50% { opacity: 0.9; transform: translate(-50%, 6px); }
}

.chapter { background: var(--bg); }
.chapter::before {
  content: ""; position: absolute; top: -15%; right: -10%;
  width: 500px; height: 500px; border-radius: 50%;
  background: rgba(18, 53, 226, 0.08); filter: blur(100px); z-index: 0;
}
.chapter-light { background: var(--bg-light); color: #0f172a; }
.chapter-light .eyebrow { color: rgba(15, 23, 42, 0.55); }
.chapter-light .headline { color: #0f172a; }
.chapter-light .headline em { color: var(--blue); }
.chapter-light .bignum { color: #0f172a; }
.chapter-light .sub { color: rgba(15, 23, 42, 0.68); }

.chapter-highlight {
  background: linear-gradient(135deg, #1a1535 0%, #0f1328 60%, var(--bg) 100%);
}

/* Monthly chart */
.chart {
  margin-top: 2.5rem; display: flex; align-items: flex-end;
  gap: 4px; height: 240px; padding: 0 0 2rem;
  overflow-x: auto; scrollbar-width: thin;
}
.col {
  display: flex; flex-direction: column; align-items: center;
  gap: 0.5rem; min-width: 32px; flex: 1; height: 100%;
  justify-content: flex-end;
}
.col .bar {
  width: 100%;
  background: linear-gradient(180deg, var(--blue) 0%, var(--blue-light) 100%);
  border-radius: 3px 3px 0 0; min-height: 2px;
  transition: height 0.6s ease;
}
.col .label {
  font-size: 0.62rem; color: var(--dim);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  writing-mode: vertical-rl; transform: rotate(180deg);
}
.chart-foot { margin-top: 1rem; font-size: 0.85rem; color: var(--dim); }
.chart-foot strong { color: var(--white); font-family: 'JetBrains Mono', monospace; }

/* Formats */
.format-split {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem; margin-top: 2.5rem;
}
.format-tile {
  padding: 2rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--line-strong);
  border-radius: 12px;
}
.format-tile .format-name {
  font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--dim); margin-bottom: 1rem; font-weight: 600;
}
.format-tile .format-pct {
  font-family: 'Instrument Serif', serif; font-style: italic;
  font-size: 3.5rem; font-weight: 400; line-height: 1;
  color: var(--white); font-variant-numeric: tabular-nums;
  margin-bottom: 1rem;
}
.format-tile .format-bar {
  height: 4px; background: rgba(255, 255, 255, 0.05);
  border-radius: 2px; overflow: hidden; margin-bottom: 0.6rem;
}
.format-tile .format-bar div {
  height: 100%;
  background: linear-gradient(90deg, var(--blue) 0%, var(--blue-light) 100%);
  transition: width 1s ease;
}
.format-tile .format-n {
  font-size: 0.8rem; color: var(--muted);
  font-variant-numeric: tabular-nums;
}

/* Platforms */
.plat-list { margin-top: 2rem; display: flex; flex-direction: column; gap: 0.75rem; }
.plat-row {
  display: grid; grid-template-columns: 180px 1fr auto;
  gap: 1rem; align-items: center;
}
.plat-row .plat-name {
  font-weight: 500; font-size: 0.9rem; text-transform: capitalize; color: var(--white);
}
.plat-row .plat-bar {
  height: 24px; background: rgba(255, 255, 255, 0.05);
  border-radius: 4px; overflow: hidden;
}
.plat-row .plat-bar .fill {
  height: 100%;
  background: linear-gradient(90deg, var(--blue) 0%, var(--blue-light) 100%);
  border-radius: 4px; transition: width 1.2s ease;
}
.plat-row .plat-val {
  font-size: 0.85rem; color: var(--muted);
  font-variant-numeric: tabular-nums; font-weight: 500;
}
@media (max-width: 540px) { .plat-row { grid-template-columns: 110px 1fr auto; } }

/* Ad card */
.ad-card {
  margin-top: 2rem; padding: 2.2rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--line-strong);
  border-radius: 12px;
}
.ad-meta { display: flex; gap: 0.5rem; margin-bottom: 1.2rem; flex-wrap: wrap; }
.ad-meta .badge {
  font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;
  font-weight: 600; padding: 0.3rem 0.75rem; border-radius: 999px;
  background: rgba(18, 53, 226, 0.15);
  color: var(--blue-light);
  border: 1px solid rgba(18, 53, 226, 0.25);
}
.ad-title {
  font-family: 'Instrument Serif', serif; font-style: italic;
  font-size: 1.5rem; font-weight: 400; color: var(--white);
  margin-bottom: 0.8rem; line-height: 1.2;
}
.ad-body {
  color: var(--muted); font-size: 1rem; font-style: italic;
  margin-bottom: 2rem; line-height: 1.6;
}
.ad-reach {
  display: flex; align-items: baseline; gap: 0.8rem;
  padding-top: 1.2rem; border-top: 1px solid var(--line-strong);
}
.ad-reach strong {
  font-family: 'Instrument Serif', serif; font-style: italic;
  font-size: 3rem; font-weight: 400; color: var(--accent);
  line-height: 1; font-variant-numeric: tabular-nums;
}
.ad-reach span {
  font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase;
  color: var(--dim); font-weight: 600;
}

/* Outro */
.outro-h { font-size: clamp(2.2rem, 6vw, 4.5rem); }
.summary {
  margin-top: 3rem; display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 2rem; padding: 2rem 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.summary div strong {
  display: block; font-family: 'Instrument Serif', serif; font-style: italic;
  font-weight: 400; font-size: clamp(1.8rem, 4vw, 2.5rem);
  color: var(--blue-light); line-height: 1;
  margin-bottom: 0.4rem; font-variant-numeric: tabular-nums;
}
.summary div span {
  font-size: 10px; color: var(--muted);
  letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600;
}
.footer {
  margin-top: 2.5rem; display: flex;
  justify-content: space-between; align-items: center;
  gap: 1.5rem; flex-wrap: wrap;
  color: var(--dim); font-size: 11px;
  letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600;
}
.footer .kiri {
  font-family: 'Instrument Serif', serif; font-style: italic;
  font-size: 1rem; letter-spacing: 0;
  text-transform: none; color: var(--white); font-weight: 400;
}

/* Dots nav */
.dots {
  position: fixed;
  right: max(16px, env(safe-area-inset-right, 0px));
  top: 50%; transform: translateY(-50%); z-index: 50;
  display: flex; flex-direction: column; gap: 10px;
}
.dots button {
  width: 8px; height: 8px; border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: transparent; padding: 0; cursor: pointer;
  transition: all .3s ease;
}
.dots button.active {
  background: var(--blue); border-color: var(--blue);
  transform: scale(1.4);
}
.dots button:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; }
@media (max-width: 640px) { .dots { display: none; } }

.reveal { opacity: 0; transform: translateY(24px); transition: opacity .9s ease, transform .9s ease; }
.card.in-view .reveal { opacity: 1; transform: none; }
.card.in-view .reveal:nth-child(2) { transition-delay: .1s; }
.card.in-view .reveal:nth-child(3) { transition-delay: .2s; }
.card.in-view .reveal:nth-child(4) { transition-delay: .3s; }
.card.in-view .reveal:nth-child(5) { transition-delay: .4s; }
@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; transition: none; }
  .deck { scroll-behavior: auto; }
  .scroll-hint { animation: none; }
}
`;
