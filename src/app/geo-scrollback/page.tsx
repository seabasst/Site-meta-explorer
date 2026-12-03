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
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..700,0..100;1,9..144,300..700,0..100&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
      />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="deck" id="deck" ref={deckRef}>
        {/* 1. HERO */}
        <section className="card hero" data-label="Start">
          <svg className="leaves" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g fill="#2d5a3d" opacity="0.6">
              <path d="M-40,520 Q80,420 180,480 Q130,540 60,560 Q0,570 -40,520 Z" />
              <path d="M680,-20 Q780,60 820,160 Q740,140 700,80 Q660,20 680,-20 Z" />
            </g>
            <g fill="#1b3b2a" opacity="0.5">
              <ellipse cx="90" cy="580" rx="120" ry="40" transform="rotate(-20 90 580)" />
              <ellipse cx="720" cy="40" rx="100" ry="34" transform="rotate(30 720 40)" />
            </g>
            <g fill="#e85a5a" opacity="0.7">
              <circle cx="140" cy="150" r="5" />
              <circle cx="680" cy="420" r="4" />
              <circle cx="580" cy="90" r="3" />
            </g>
          </svg>
          <div className="inner">
            <div className="mark reveal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="3" />
                <circle cx="12" cy="12" r="9" opacity="0.4" />
              </svg>
              GEO Pulse · Wrapped
            </div>
            <h1 className="reveal">
              <span className="brand">Blomsterlandet</span>
              <span className="year">2026</span>
              <span className="wrapped">Wrapped.</span>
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
        <section className="card mentions" data-label="Omnämnanden">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 01 · Så ofta AI valde er</div>
            <h2 className="headline reveal">Ni blev <em style={{ fontStyle: "italic", color: "var(--petal-soft)" }}>omnämnda</em></h2>
            <p className="bignum gold reveal">9 657</p>
            <p className="sub reveal">gånger som källa i Google AI-svar. Mer än era tre närmaste konkurrenter tillsammans.</p>
            <div className="reveal" style={{ marginTop: "2.5rem" }}>
              <span className="pill">Google AI</span>
              <span className="pill" style={{ color: "var(--dim)" }}>ChatGPT · data pending</span>
            </div>
          </div>
        </section>

        {/* 3. SEARCH VOLUME */}
        <section className="card volume" data-label="Räckvidd">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 02 · Räckvidd</div>
            <h2 className="headline reveal">Bakom era omnämnanden ligger</h2>
            <p className="bignum reveal" style={{ color: "var(--moss)" }}>
              3,3<span style={{ fontSize: "0.5em", verticalAlign: "0.3em", letterSpacing: 0 }}>M</span>
            </p>
            <p className="sub reveal">svenska sökningar där Google valde att visa AI-svar. Ni syntes i var och en av dem.</p>
            <p className="caption reveal" style={{ marginTop: "3rem" }}>AI Search Volume · ackumulerat 2026</p>
          </div>
        </section>

        {/* 4. SHARE OF VOICE */}
        <section className="card sov" data-label="Share of Voice">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 03 · Vertikalen</div>
            <h2 className="headline reveal">Ni äger svensk <em style={{ fontStyle: "italic", color: "var(--petal-soft)" }}>trädgård</em> i AI.</h2>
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
        <section className="card topurl" data-label="Vinnarsidan">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 04 · Vinnarsidan</div>
            <h2 className="headline reveal">Pelargonen räddade året.</h2>
            <p className="sub reveal">En enda skötselguide stod för mer AI-synlighet än hela Wexthusets 2026-produktion.</p>
            <div className="url-card reveal">
              <div className="url">
                blomsterlandet.se/tips-rad/tradgard/sommarblommor/<strong style={{ color: "var(--cream)" }}>pelargon-skotselrad/</strong>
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
        <section className="card moat" data-label="Innehållsvall">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 05 · Vallen</div>
            <h2 className="headline reveal">
              /tips-rad/ är er <em style={{ fontStyle: "italic", color: "var(--petal)" }}>GEO-moat</em>.
            </h2>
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
        <section className="card vs" data-label="Plantagen">
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Kapitel 06 · Duellen</div>
            <h2 className="headline reveal">Ni mot <em style={{ fontStyle: "italic", color: "var(--petal-soft)" }}>Plantagen</em>.</h2>
            <p className="sub reveal">Det året Blomsterlandet blev AI:ernas förstaval i svensk trädgårdshandel.</p>
            <div className="vs-split reveal">
              <div className="vs-side you">
                <div className="label">Er</div>
                <div className="name" style={{ color: "var(--petal)" }}>Blomsterlandet</div>
                <div className="n">9 657</div>
                <div className="unit">Omnämnanden</div>
              </div>
              <div className="vs-x">vs</div>
              <div className="vs-side">
                <div className="label">Konkurrent</div>
                <div className="name" style={{ color: "var(--cream)" }}>Plantagen</div>
                <div className="n">2 895</div>
                <div className="unit">Omnämnanden</div>
              </div>
            </div>
            <p className="sub reveal" style={{ textAlign: "center", margin: "2.5rem auto 0", color: "var(--mist)" }}>
              <strong style={{ color: "var(--bloom)" }}>3,3×</strong> fler än er närmaste konkurrent.
            </p>
          </div>
        </section>

        {/* 8. OUTRO */}
        <section className="card outro" data-label="Sammanfattning">
          <svg className="leaves" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g fill="#2d5a3d" opacity="0.5">
              <path d="M600,-40 Q780,80 820,220 Q720,180 650,120 Q580,40 600,-40 Z" />
            </g>
            <g fill="#e85a5a" opacity="0.5">
              <circle cx="120" cy="100" r="4" />
              <circle cx="200" cy="140" r="3" />
              <circle cx="90" cy="180" r="2" />
            </g>
          </svg>
          <div className="inner">
            <div className="eyebrow reveal"><span className="dot" />Avslut</div>
            <h2 className="headline reveal" style={{ fontSize: "clamp(2.2rem,6vw,4rem)" }}>
              Ni har gjort <em style={{ fontStyle: "italic", color: "var(--petal-soft)" }}>året</em>.<br />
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
  --ink: #0f2a1f;
  --moss: #1b3b2a;
  --leaf: #2d5a3d;
  --cream: #f4ecd8;
  --paper: #ede3c7;
  --petal: #e85a5a;
  --petal-soft: #f4a3a3;
  --bloom: #ffb347;
  --gold: #d4a84a;
  --mist: rgba(244, 236, 216, 0.72);
  --dim: rgba(244, 236, 216, 0.5);
  --line: rgba(244, 236, 216, 0.18);
  color-scheme: dark;
}
html, body { background: var(--ink); margin: 0; padding: 0; }
body {
  color: var(--cream);
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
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
  font-family: 'Inter', system-ui, sans-serif;
}
.inner { width: 100%; max-width: 920px; margin: 0 auto; position: relative; z-index: 2; }
.eyebrow { font-size: 0.72rem; letter-spacing: 0.22em; text-transform: uppercase; color: var(--dim); font-weight: 600; margin-bottom: 1.5rem; }
.eyebrow .dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--petal); margin-right: 0.6rem; vertical-align: middle; }
.bignum { font-family: 'Fraunces', Georgia, serif; font-weight: 300; font-size: clamp(5rem, 22vw, 14rem); line-height: 0.88; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: var(--cream); margin: 0; }
.bignum.gold { color: var(--bloom); }
.sub { font-size: clamp(1rem, 1.4vw, 1.25rem); color: var(--mist); max-width: 44ch; margin: 1.5rem 0 0; }
.headline { font-family: 'Fraunces', Georgia, serif; font-weight: 400; font-size: clamp(2rem, 5vw, 3.5rem); line-height: 1; letter-spacing: -0.02em; margin: 0 0 1.5rem; text-wrap: balance; }
.caption { font-size: 0.78rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dim); font-weight: 600; }

.hero { background: radial-gradient(ellipse at 30% 20%, #3a6b4a 0%, var(--moss) 40%, var(--ink) 100%); padding-top: 6rem; }
.hero .mark { display: inline-flex; align-items: center; gap: 0.6rem; padding: 0.5rem 1rem; border: 1px solid var(--line); border-radius: 999px; font-size: 0.72rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--cream); margin-bottom: 2rem; }
.hero .mark svg { width: 14px; height: 14px; }
.hero h1 { font-family: 'Fraunces', Georgia, serif; font-weight: 300; font-size: clamp(3.5rem, 13vw, 10rem); line-height: 0.88; letter-spacing: -0.035em; margin: 0; }
.hero h1 .brand { font-weight: 500; color: var(--cream); font-style: normal; display: block; }
.hero h1 .year { color: var(--bloom); font-weight: 500; }
.hero h1 .wrapped { font-style: italic; color: var(--petal); display: block; margin-top: 0.1em; }
.hero .meta { display: flex; gap: 2rem; flex-wrap: wrap; margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid var(--line); color: var(--mist); font-size: 0.85rem; }
.hero .meta span strong { display: block; color: var(--cream); font-size: 0.72rem; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 0.25rem; font-weight: 600; }
.hero .scroll-hint { position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%); font-size: 0.7rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--dim); animation: pulse 2s ease-in-out infinite; z-index: 3; }
@keyframes pulse { 0%, 100% { opacity: 0.4; transform: translate(-50%, 0); } 50% { opacity: 0.9; transform: translate(-50%, 6px); } }

.leaves { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0.35; }

.mentions { background: linear-gradient(170deg, var(--moss) 0%, var(--ink) 100%); }

.volume { background: var(--cream); color: var(--ink); }
.volume .bignum { color: var(--moss); }
.volume .eyebrow { color: rgba(15,42,31,0.55); }
.volume .eyebrow .dot { background: var(--petal); }
.volume .sub { color: rgba(15,42,31,0.72); }
.volume .caption { color: rgba(15,42,31,0.5); }
.volume .headline { color: var(--ink); }

.sov { background: var(--moss); }
.sov-chart { margin-top: 2rem; display: flex; flex-direction: column; gap: 0.9rem; }
.sov-row { display: grid; grid-template-columns: 1fr 2.2fr auto; gap: 1rem; align-items: center; }
.sov-row .name { font-weight: 500; font-size: 0.95rem; }
.sov-row .name.you { color: var(--petal); font-weight: 700; }
.sov-row .bar { height: 28px; background: rgba(244, 236, 216, 0.08); border-radius: 3px; position: relative; overflow: hidden; }
.sov-row .fill { height: 100%; background: var(--cream); border-radius: 3px; transition: width 1.2s cubic-bezier(.3,.7,.2,1); }
.sov-row.you .fill { background: linear-gradient(90deg, var(--petal) 0%, var(--bloom) 100%); }
.sov-row .val { font-size: 0.85rem; color: var(--mist); font-variant-numeric: tabular-nums; }

.topurl { background: linear-gradient(135deg, #5a2020 0%, #3a1515 60%, var(--ink) 100%); }
.topurl .url-card { margin-top: 2rem; padding: 2rem; background: rgba(244, 236, 216, 0.06); border: 1px solid var(--line); border-radius: 6px; }
.topurl .url { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 0.82rem; color: var(--bloom); word-break: break-all; margin-bottom: 1.5rem; line-height: 1.6; }
.topurl .stats { display: flex; gap: 2.5rem; flex-wrap: wrap; }
.topurl .stats div strong { display: block; font-family: 'Fraunces', serif; font-size: 2.5rem; font-weight: 400; color: var(--cream); line-height: 1; margin-bottom: 0.25rem; font-variant-numeric: tabular-nums; }
.topurl .stats div span { color: var(--dim); font-size: 0.72rem; letter-spacing: 0.15em; text-transform: uppercase; }

.moat { background: var(--paper); color: var(--ink); }
.moat .eyebrow { color: rgba(15,42,31,0.55); }
.moat .sub { color: rgba(15,42,31,0.72); }
.moat .headline { color: var(--ink); }
.moat-grid { margin-top: 2.5rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.75rem; }
.moat-item { padding: 1rem 1.2rem; background: rgba(15,42,31,0.05); border-left: 3px solid var(--petal); border-radius: 2px; display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-width: 0; }
.moat-item .slug { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 0.72rem; color: rgba(15,42,31,0.75); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.moat-item .num { font-family: 'Fraunces', serif; font-size: 1.1rem; font-weight: 500; color: var(--moss); font-variant-numeric: tabular-nums; flex-shrink: 0; }

.vs { background: var(--ink); }
.vs-split { display: grid; grid-template-columns: 1fr auto 1fr; gap: 1.5rem; align-items: center; margin-top: 3rem; }
.vs-side { text-align: center; padding: 2rem 1rem; }
.vs-side .label { font-size: 0.72rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--dim); margin-bottom: 0.5rem; font-weight: 600; }
.vs-side.you .label { color: var(--petal-soft); }
.vs-side .name { font-family: 'Fraunces', serif; font-size: 1.6rem; margin-bottom: 1.5rem; font-weight: 500; }
.vs-side .n { font-family: 'Fraunces', serif; font-size: clamp(3rem, 9vw, 5.5rem); line-height: 1; font-weight: 300; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.vs-side .unit { font-size: 0.78rem; color: var(--dim); letter-spacing: 0.15em; text-transform: uppercase; margin-top: 0.5rem; font-weight: 600; }
.vs-x { font-family: 'Fraunces', serif; font-style: italic; font-size: 2rem; color: var(--dim); }
@media (max-width: 640px) { .vs-split { grid-template-columns: 1fr; gap: 0.5rem; } .vs-x { font-size: 1.4rem; } }

.outro { background: radial-gradient(ellipse at 70% 30%, #4a2020 0%, var(--ink) 60%); }
.outro .summary { margin-top: 3rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 2rem; padding: 2rem 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.outro .summary div strong { display: block; font-family: 'Fraunces', serif; font-weight: 400; font-size: clamp(1.8rem, 4vw, 2.5rem); color: var(--bloom); line-height: 1; margin-bottom: 0.4rem; font-variant-numeric: tabular-nums; }
.outro .summary div span { font-size: 0.72rem; color: var(--mist); letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; }
.outro .footer { margin-top: 2.5rem; display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; flex-wrap: wrap; color: var(--dim); font-size: 0.78rem; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; }
.outro .footer .kiri { font-family: 'Fraunces', serif; font-style: italic; font-size: 1rem; letter-spacing: 0; text-transform: none; color: var(--cream); font-weight: 400; }

.dots { position: fixed; right: max(16px, env(safe-area-inset-right, 0px)); top: 50%; transform: translateY(-50%); z-index: 50; display: flex; flex-direction: column; gap: 10px; }
.dots button { width: 8px; height: 8px; border-radius: 50%; border: 1px solid rgba(244,236,216,0.4); background: transparent; padding: 0; cursor: pointer; transition: all .3s ease; }
.dots button.active { background: var(--petal); border-color: var(--petal); transform: scale(1.4); }
.dots button:focus-visible { outline: 2px solid var(--bloom); outline-offset: 3px; }
@media (max-width: 640px) { .dots { display: none; } }

.reveal { opacity: 0; transform: translateY(24px); transition: opacity .9s ease, transform .9s ease; }
.card.in-view .reveal { opacity: 1; transform: none; }
.card.in-view .reveal:nth-child(2) { transition-delay: .1s; }
.card.in-view .reveal:nth-child(3) { transition-delay: .2s; }
.card.in-view .reveal:nth-child(4) { transition-delay: .3s; }
.card.in-view .reveal:nth-child(5) { transition-delay: .4s; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } .deck { scroll-behavior: auto; } .hero .scroll-hint { animation: none; } }

.pill { display: inline-block; padding: 0.3rem 0.75rem; border: 1px solid var(--line); border-radius: 999px; font-size: 0.7rem; letter-spacing: 0.15em; text-transform: uppercase; font-weight: 600; margin-right: 0.4rem; }
`;
