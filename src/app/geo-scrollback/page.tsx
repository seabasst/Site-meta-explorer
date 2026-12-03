"use client";

import { useEffect, useRef } from "react";
import { ScrollbackNav } from "@/components/scrollback-nav";

export default function GeoScrollback() {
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
      (entries) => {
        entries.forEach((entry) => {
          const i = cards.indexOf(entry.target as HTMLElement);
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            entry.target.classList.add("in-view");
            dots.forEach((d, j) => d.classList.toggle("active", j === i));
          }
        });
      },
      { threshold: [0, 0.5, 1] }
    );
    cards.forEach((c) => io.observe(c));

    cards[0]?.classList.add("in-view");
    dots[0]?.classList.add("active");

    const onKey = (e: KeyboardEvent) => {
      const current = cards.findIndex((c) => {
        const r = c.getBoundingClientRect();
        return r.top >= -10 && r.top < window.innerHeight / 2;
      });
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        cards[Math.min(current + 1, cards.length - 1)]?.scrollIntoView({ behavior: "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        cards[Math.max(current - 1, 0)]?.scrollIntoView({ behavior: "smooth" });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <ScrollbackNav />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="deck" id="deck" ref={deckRef}>
        {/* 1. HERO */}
        <section className="card hero" data-label="Start">
          <div className="orbs" aria-hidden="true">
            <div className="orb orb-1" />
            <div className="orb orb-2" />
          </div>
          <div className="inner">
            <div className="eyebrow-chip reveal">
              <span className="dot" /> GEO Scrollback · 2026
            </div>
            <h1 className="hero-h1 reveal">
              <span className="brand">Blomsterlandet</span>
              <span className="italic-accent">i AI.</span>
            </h1>
            <div className="meta reveal">
              <span><strong>Marknad</strong>Sverige / svenska</span>
              <span><strong>Motor</strong>Google AI Overviews</span>
              <span><strong>Datakälla</strong>DataForSEO LLM Mentions</span>
              <span><strong>Mätpunkt</strong>03 dec 2026</span>
            </div>
          </div>
          <div className="scroll-hint">Scroll ↓</div>
        </section>

        {/* 2. MENTIONS */}
        <section className="card chapter" data-label="Omnämnanden">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 01 · Så ofta AI valde er</div>
            <h2 className="headline reveal">Ni blev <em>omnämnda</em></h2>
            <p className="bignum accent reveal">9 657</p>
            <p className="sub reveal">gånger som källa i Google AI-svar. Mer än era tre närmaste konkurrenter tillsammans.</p>
            <div className="reveal pill-row">
              <span className="pill active">Google AI</span>
              <span className="pill muted">ChatGPT · data pending</span>
            </div>
          </div>
        </section>

        {/* 3. SEARCH VOLUME */}
        <section className="card chapter-light" data-label="Räckvidd">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 02 · Räckvidd</div>
            <h2 className="headline reveal">Bakom era omnämnanden ligger</h2>
            <p className="bignum reveal">3,3<span className="unit">M</span></p>
            <p className="sub reveal">svenska sökningar där Google valde att visa AI-svar. Ni syntes i var och en av dem.</p>
            <p className="caption reveal">AI Search Volume · ackumulerat 2026</p>
          </div>
        </section>

        {/* 4. SHARE OF VOICE */}
        <section className="card chapter" data-label="Share of Voice">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 03 · Vertikalen</div>
            <h2 className="headline reveal">Ni äger svensk <em>trädgård</em> i AI.</h2>
            <p className="sub reveal">Share of voice när Google AI svarar på trädgårds-, odlings- och växtfrågor på svenska.</p>
            <div className="sov-chart reveal">
              {[
                { n: "Blomsterlandet", v: "9 657", pct: 100, you: true },
                { n: "Plantagen", v: "2 895", pct: 30 },
                { n: "Odla.nu", v: "2 251", pct: 23 },
                { n: "Wexthuset", v: "1 764", pct: 18 },
                { n: "Granngården", v: "1 633", pct: 17 },
                { n: "Hasselfors Garden", v: "1 561", pct: 16 },
                { n: "Bygghemma", v: "1 110", pct: 11 },
                { n: "Impecta", v: "988", pct: 10 },
              ].map((row) => (
                <div key={row.n} className={`sov-row ${row.you ? "you" : ""}`}>
                  <div className={`name ${row.you ? "you" : ""}`}>{row.n}</div>
                  <div className="bar"><div className="fill" style={{ width: `${row.pct}%` }} /></div>
                  <div className="val">{row.v}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. TOP URL */}
        <section className="card chapter-highlight" data-label="Vinnarsidan">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 04 · Vinnarsidan</div>
            <h2 className="headline reveal">Pelargonen räddade året.</h2>
            <p className="sub reveal">En enda skötselguide stod för mer AI-synlighet än hela Wexthusets 2026-produktion.</p>
            <div className="url-card reveal">
              <div className="url">
                blomsterlandet.se/tips-rad/tradgard/sommarblommor/<strong>pelargon-skotselrad/</strong>
              </div>
              <div className="stats">
                <div><strong>64</strong><span>AI-omnämnanden</span></div>
                <div><strong>38 460</strong><span>Månatlig AI-sökvolym</span></div>
                <div><strong>#1</strong><span>Topciterad URL</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. MOAT */}
        <section className="card chapter-light" data-label="Innehållsvall">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 05 · Vallen</div>
            <h2 className="headline reveal">/tips-rad/ är er <em>GEO-moat</em>.</h2>
            <p className="sub reveal">Nio av era tio mest AI-citerade sidor ligger under samma bibliotek. Rådgivande, handgjort innehåll som AI faktiskt litar på.</p>
            <div className="moat-grid reveal">
              {[
                ["/pelargon-skotselrad/", "38 460"],
                ["/overvintra-pelargoner/", "25 190"],
                ["/odla-gurka/", "23 860"],
                ["/jordgubbar-odla-sjalv/", "22 250"],
                ["/satta-potatis/", "21 970"],
                ["/dahlia-fran-vintervila/", "21 330"],
                ["/orkideer-skotsel/", "18 060"],
                ["/tomatplantor-flytta-ut/", "14 160"],
                ["/sommarblommor-soligt-lage/", "11 510"],
              ].map(([slug, n]) => (
                <div key={slug} className="moat-item">
                  <span className="slug">{slug}</span>
                  <span className="num">{n}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. VS */}
        <section className="card chapter" data-label="Plantagen">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 06 · Duellen</div>
            <h2 className="headline reveal">Ni mot <em>Plantagen</em>.</h2>
            <p className="sub reveal">Det året Blomsterlandet blev AI:ernas förstaval i svensk trädgårdshandel.</p>
            <div className="vs-split reveal">
              <div className="vs-side you">
                <div className="vs-label">Er</div>
                <div className="vs-name">Blomsterlandet</div>
                <div className="vs-n">9 657</div>
                <div className="vs-unit">Omnämnanden</div>
              </div>
              <div className="vs-x">vs</div>
              <div className="vs-side">
                <div className="vs-label">Konkurrent</div>
                <div className="vs-name">Plantagen</div>
                <div className="vs-n">2 895</div>
                <div className="vs-unit">Omnämnanden</div>
              </div>
            </div>
            <p className="vs-caption reveal">
              <strong>3,3×</strong> fler än er närmaste konkurrent.
            </p>
          </div>
        </section>

        {/* 8. OUTRO */}
        <section className="card chapter" data-label="Sammanfattning">
          <div className="orbs" aria-hidden="true">
            <div className="orb orb-3" />
          </div>
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Avslut</div>
            <h2 className="headline reveal outro-h">
              Ni har gjort <em>året</em>.<br />
              AI har märkt det.
            </h2>
            <div className="summary reveal">
              <div><strong>9 657</strong><span>AI-omnämnanden</span></div>
              <div><strong>3,3M</strong><span>Sökvolym bakom</span></div>
              <div><strong>~40%</strong><span>Share of voice</span></div>
              <div><strong>3,3×</strong><span>vs Plantagen</span></div>
            </div>
            <div className="footer reveal">
              <span>GEO Pulse · Sverige · 2026</span>
              <span className="kiri">Levererad av KiriMedia</span>
            </div>
          </div>
        </section>
      </div>

      <nav className="dots" id="dots" ref={dotsRef} aria-label="Sektioner" />
    </>
  );
}

const CSS = `
:root {
  /* Genome (src/app/dashboard/v3): stone ink, paper, rose. --blue keeps its name but is Genome rose. */
  --bg: #1c1917;
  --bg-lift: #292524;
  --bg-light: #FAF9F7;
  --blue: #e11d48;
  --blue-light: #fb7185;
  --accent: #fb7185;
  --white: #FAF9F7;
  --muted: #a8a29e;
  --dim: #78716c;
  --line: rgba(250, 249, 247, 0.08);
  --line-strong: rgba(250, 249, 247, 0.14);
  color-scheme: dark;
}
html, body { background: var(--bg); margin: 0; padding: 0; }
body {
  color: var(--white);
  font-family: var(--font-geist-sans), system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
  line-height: 1.5;
  overflow: hidden;
}
* { box-sizing: border-box; }

.deck {
  scroll-snap-type: y mandatory;
  overflow-y: auto;
  height: 100vh;
  scroll-behavior: smooth;
}
.card {
  scroll-snap-align: start;
  scroll-snap-stop: always;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  padding-block: 4rem;
  padding-left: max(24px, env(safe-area-inset-left, 0px));
  padding-right: max(24px, env(safe-area-inset-right, 0px));
  overflow: hidden;
}
.inner { width: 100%; max-width: 1080px; margin: 0 auto; position: relative; z-index: 2; }

/* Orbs */
.orbs { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.orb { position: absolute; border-radius: 50%; filter: blur(100px); }
.orb-1 { top: -20%; left: -10%; width: 600px; height: 600px; background: rgba(225, 29, 72, 0.10); }
.orb-2 { bottom: -30%; right: -5%; width: 500px; height: 500px; background: rgba(225, 29, 72, 0.08); }
.orb-3 { top: 20%; right: 10%; width: 400px; height: 400px; background: rgba(225, 29, 72, 0.08); }

/* Eyebrow */
.eyebrow {
  font-size: 11px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--muted);
  font-weight: 600;
  margin-bottom: 1.5rem;
}
.eyebrow .dot {
  display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  background: var(--blue); margin-right: 0.6rem; vertical-align: middle;
}
.eyebrow-chip {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.4rem 0.85rem; border-radius: 999px;
  font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; font-weight: 500;
  color: var(--blue); background: rgba(225, 29, 72, 0.1); border: 1px solid rgba(225, 29, 72, 0.25);
  margin-bottom: 2rem;
}
.eyebrow-chip .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--blue); }

/* Display type */
.bignum {
  font-family: inherit;
  font-weight: 600;
  font-style: normal;
  font-size: clamp(5rem, 22vw, 14rem);
  line-height: 0.88;
  letter-spacing: -0.05em;
  font-variant-numeric: tabular-nums;
  color: var(--white);
  margin: 0;
}
.bignum.accent { color: var(--accent); }
.bignum .unit { font-size: 0.5em; vertical-align: 0.3em; letter-spacing: 0; margin-left: 0.1em; }

.headline {
  font-family: inherit;
  font-weight: 600;
  font-style: normal;
  font-size: clamp(2.2rem, 5.5vw, 4rem);
  line-height: 0.95;
  letter-spacing: -0.02em;
  margin: 0 0 1.5rem;
  text-wrap: balance;
  color: var(--white);
}
.headline em { font-style: normal; color: var(--blue-light); }

.sub {
  font-size: clamp(1rem, 1.4vw, 1.15rem);
  color: var(--muted);
  max-width: 46ch;
  margin: 1.5rem 0 0;
  line-height: 1.6;
}
.caption {
  font-size: 11px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--dim);
  font-weight: 600;
  margin-top: 3rem;
}

/* HERO */
.hero { background: radial-gradient(55% 60% at 50% 0%, #ffe4e6 0%, rgba(250, 249, 247, 0) 70%), var(--bg-light); color: #1c1917; padding-top: 6rem; }
.hero .orbs { display: none; }
.hero-h1 { letter-spacing: -0.045em !important; }
.hero .meta { border-top-color: rgba(28, 25, 23, 0.1) !important; color: #78716c !important; }
.hero .meta span strong, .hero-h1 .brand { color: #1c1917 !important; }
.hero-h1 {
  font-family: inherit;
  font-weight: 600;
  font-size: clamp(3.5rem, 12vw, 9rem);
  line-height: 0.9;
  letter-spacing: -0.03em;
  margin: 0;
}
.hero-h1 .brand { display: block; color: var(--white); font-style: normal; }
.hero-h1 .italic-accent { display: block; color: var(--blue); font-style: normal; margin-top: 0.1em; }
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
  color: var(--dim); animation: pulse 2s ease-in-out infinite; z-index: 3;
}
@keyframes pulse {
  0%, 100% { opacity: 0.4; transform: translate(-50%, 0); }
  50% { opacity: 0.9; transform: translate(-50%, 6px); }
}

.pill-row { margin-top: 2rem; display: flex; gap: 0.5rem; flex-wrap: wrap; }
.pill {
  display: inline-block; padding: 0.4rem 0.9rem; border-radius: 999px;
  font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600;
  border: 1px solid var(--line-strong);
}
.pill.active { background: rgba(225, 29, 72, 0.15); color: var(--blue-light); border-color: rgba(225, 29, 72, 0.3); }
.pill.muted { color: var(--dim); }

/* Chapters */
.chapter { background: var(--bg); }
.chapter::before {
  content: ""; position: absolute; top: -15%; right: -10%;
  width: 500px; height: 500px; border-radius: 50%;
  background: rgba(225, 29, 72, 0.08); filter: blur(100px); z-index: 0;
}

.chapter-light {
  background: var(--bg-light);
  color: #1c1917;
}
.chapter-light .eyebrow { color: rgba(28, 25, 23, 0.55); }
.chapter-light .eyebrow .dot { background: var(--blue); }
.chapter-light .headline { color: #1c1917; }
.chapter-light .headline em { color: var(--blue); }
.chapter-light .bignum { color: #1c1917; }
.chapter-light .sub { color: rgba(28, 25, 23, 0.68); }
.chapter-light .caption { color: rgba(28, 25, 23, 0.5); }

.chapter-highlight {
  background: linear-gradient(135deg, #4c0519 0%, #1c1917 60%, var(--bg) 100%);
}

/* Share of voice chart */
.sov-chart { margin-top: 2rem; display: flex; flex-direction: column; gap: 0.75rem; }
.sov-row { display: grid; grid-template-columns: 1.2fr 2.5fr auto; gap: 1rem; align-items: center; }
.sov-row .name { font-weight: 500; font-size: 0.9rem; color: var(--white); }
.sov-row .name.you { color: var(--blue-light); font-weight: 700; }
.sov-row .bar { height: 26px; background: rgba(255, 255, 255, 0.05); border-radius: 4px; overflow: hidden; }
.sov-row .fill { height: 100%; background: rgba(255, 255, 255, 0.5); border-radius: 4px; transition: width 1.2s cubic-bezier(.3, .7, .2, 1); }
.sov-row.you .fill { background: linear-gradient(90deg, var(--blue) 0%, var(--blue-light) 100%); }
.sov-row .val { font-size: 0.85rem; color: var(--muted); font-variant-numeric: tabular-nums; }

/* URL card */
.url-card {
  margin-top: 2rem; padding: 2rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--line-strong);
  border-radius: 12px;
}
.url {
  font-family: var(--font-geist-mono), ui-monospace, monospace;
  font-size: 0.82rem; color: var(--accent);
  word-break: break-all; margin-bottom: 1.5rem; line-height: 1.6;
}
.url strong { color: var(--white); }
.url-card .stats { display: flex; gap: 2.5rem; flex-wrap: wrap; }
.url-card .stats div strong {
  display: block; font-family: inherit;
  font-size: 2.5rem; font-weight: 600; font-style: normal;
  color: var(--white); line-height: 1; margin-bottom: 0.25rem;
  font-variant-numeric: tabular-nums;
}
.url-card .stats div span {
  color: var(--dim); font-size: 10px;
  letter-spacing: 0.15em; text-transform: uppercase; font-weight: 600;
}

/* Moat grid */
.moat-grid {
  margin-top: 2.5rem; display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0.75rem;
}
.moat-item {
  padding: 1rem 1.2rem;
  background: rgba(225, 29, 72, 0.04);
  border-left: 3px solid var(--blue);
  border-radius: 3px;
  display: flex; justify-content: space-between; align-items: center;
  gap: 1rem; min-width: 0;
}
.moat-item .slug {
  font-family: var(--font-geist-mono), ui-monospace, monospace;
  font-size: 0.75rem; color: rgba(28, 25, 23, 0.75);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0;
}
.moat-item .num {
  font-family: inherit; font-style: normal;
  font-size: 1.2rem; font-weight: 600; color: var(--blue);
  font-variant-numeric: tabular-nums; flex-shrink: 0;
}

/* VS */
.vs-split {
  display: grid; grid-template-columns: 1fr auto 1fr; gap: 1.5rem;
  align-items: center; margin-top: 3rem;
}
.vs-side { text-align: center; padding: 2rem 1rem; }
.vs-label {
  font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--dim); margin-bottom: 0.5rem; font-weight: 600;
}
.vs-side.you .vs-label { color: var(--blue-light); }
.vs-name {
  font-family: inherit; font-style: normal;
  font-size: 1.6rem; color: var(--white); margin-bottom: 1.5rem; font-weight: 600;
}
.vs-side.you .vs-name { color: var(--blue-light); }
.vs-n {
  font-family: inherit; font-style: normal;
  font-size: clamp(3rem, 9vw, 5.5rem); line-height: 1; font-weight: 600;
  font-variant-numeric: tabular-nums; letter-spacing: -0.03em;
  color: var(--white);
}
.vs-side.you .vs-n { color: var(--blue); }
.vs-unit {
  font-size: 11px; color: var(--dim);
  letter-spacing: 0.15em; text-transform: uppercase;
  margin-top: 0.5rem; font-weight: 600;
}
.vs-x {
  font-family: inherit; font-style: normal;
  font-size: 2rem; color: var(--dim);
}
.vs-caption {
  text-align: center; margin: 2.5rem auto 0;
  color: var(--muted); font-size: 1rem;
}
.vs-caption strong { color: var(--accent); font-family: inherit; font-style: normal; font-size: 1.4em; }
@media (max-width: 640px) {
  .vs-split { grid-template-columns: 1fr; gap: 0.5rem; }
  .vs-x { font-size: 1.4rem; }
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
  display: block; font-family: inherit; font-style: normal;
  font-weight: 600; font-size: clamp(1.8rem, 4vw, 2.5rem);
  color: var(--accent); line-height: 1;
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
  font-family: inherit; font-style: normal;
  font-size: 1rem; letter-spacing: 0;
  text-transform: none; color: var(--white); font-weight: 600;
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
  border: 1px solid rgba(120, 113, 108, 0.6);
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
