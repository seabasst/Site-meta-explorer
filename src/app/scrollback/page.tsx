import Link from "next/link";
import { ScrollbackNav } from "@/components/scrollback-nav";

export const metadata = {
  title: "Scrollback · KiriMedia",
  description: "Årets prestationer, berättade som en scrollback. Facebook Ads och GEO.",
};

export default function ScrollbackHub() {
  return (
    <>
      <ScrollbackNav />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..700,0..100;1,9..144,300..700,0..100&family=Inter:wght@400;500;600;700&display=swap"
      />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <main className="hub">
        <div className="hub-inner">
          <div className="hub-eyebrow">
            <span className="dot" />
            Scrollback · 2026
          </div>
          <h1 className="hub-title">
            Året som siffror — <em>fast snyggt</em>.
          </h1>
          <p className="hub-sub">
            Spotify Wrapped för resultat. Välj vilken berättelse ni vill se först.
          </p>

          <div className="cards">
            <Link href="/scrollback/facebook-ads" className="card card-fb">
              <div className="card-top">
                <span className="card-tag">Facebook Ads</span>
                <span className="card-arrow" aria-hidden>↗</span>
              </div>
              <div className="card-body">
                <h2>Så här annonserade ni.</h2>
                <p>
                  Spend, räckvidd, top-ads, hooks och stängningsrytm från hela året —
                  från Meta Ad Library och era egna konton.
                </p>
              </div>
              <div className="card-foot">
                <span>Snart tillgänglig</span>
              </div>
            </Link>

            <Link href="/geo-scrollback" className="card card-geo">
              <div className="card-top">
                <span className="card-tag">GEO</span>
                <span className="card-arrow" aria-hidden>↗</span>
              </div>
              <div className="card-body">
                <h2>Så här syntes ni i AI.</h2>
                <p>
                  Omnämnanden i Google AI och ChatGPT, share of voice mot
                  konkurrenter, vinnarsidor och innehållsvall.
                </p>
              </div>
              <div className="card-foot">
                <span className="live">● Live · Blomsterlandet demo</span>
              </div>
            </Link>
          </div>

          <p className="hub-footer">
            Powered by GEO Pulse · Levererad av{" "}
            <em>KiriMedia</em>
          </p>
        </div>
      </main>
    </>
  );
}

const CSS = `
:root {
  --ink: #0f2a1f;
  --moss: #1b3b2a;
  --cream: #f4ecd8;
  --paper: #ede3c7;
  --petal: #e85a5a;
  --petal-soft: #f4a3a3;
  --bloom: #ffb347;
  --mist: rgba(244, 236, 216, 0.72);
  --dim: rgba(244, 236, 216, 0.5);
  --line: rgba(244, 236, 216, 0.14);
  color-scheme: dark;
}
html, body { background: var(--ink); margin: 0; padding: 0; }
body { color: var(--cream); font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; line-height: 1.5; }
* { box-sizing: border-box; }

.hub {
  min-height: 100vh;
  background:
    radial-gradient(ellipse at 20% 10%, #3a6b4a 0%, transparent 55%),
    radial-gradient(ellipse at 80% 90%, #5a2020 0%, transparent 55%),
    var(--ink);
  padding: 7rem max(24px, env(safe-area-inset-left, 0px)) 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hub-inner { width: 100%; max-width: 1080px; margin: 0 auto; }
.hub-eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--dim);
  font-weight: 600;
  margin-bottom: 1.5rem;
}
.hub-eyebrow .dot {
  display: inline-block;
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--petal);
  margin-right: 0.6rem;
  vertical-align: middle;
}
.hub-title {
  font-family: 'Fraunces', Georgia, serif;
  font-weight: 300;
  font-size: clamp(2.6rem, 7vw, 5rem);
  line-height: 1;
  letter-spacing: -0.03em;
  margin: 0 0 1rem;
  text-wrap: balance;
  max-width: 14ch;
}
.hub-title em { font-style: italic; color: var(--petal-soft); font-weight: 400; }
.hub-sub {
  color: var(--mist);
  font-size: clamp(1rem, 1.3vw, 1.2rem);
  max-width: 48ch;
  margin: 0 0 3rem;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 4rem;
}
.card {
  display: flex;
  flex-direction: column;
  padding: 2rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  text-decoration: none;
  color: inherit;
  transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
  min-height: 320px;
  position: relative;
  overflow: hidden;
}
.card:hover {
  transform: translateY(-4px);
  border-color: rgba(244, 236, 216, 0.3);
}
.card:focus-visible { outline: 2px solid var(--bloom); outline-offset: 4px; }

.card-fb {
  background: linear-gradient(140deg, rgba(31, 92, 184, 0.18) 0%, rgba(15, 42, 31, 0.6) 70%);
  border-color: rgba(100, 160, 255, 0.2);
}
.card-geo {
  background: linear-gradient(140deg, rgba(232, 90, 90, 0.18) 0%, rgba(27, 59, 42, 0.6) 70%);
  border-color: rgba(232, 90, 90, 0.3);
}

.card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; }
.card-tag {
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 700;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  background: rgba(244, 236, 216, 0.1);
}
.card-fb .card-tag { color: #b6d1ff; background: rgba(100, 160, 255, 0.15); }
.card-geo .card-tag { color: var(--petal-soft); background: rgba(232, 90, 90, 0.2); }
.card-arrow { font-size: 1.4rem; color: var(--mist); font-family: 'Fraunces', serif; }

.card-body { flex: 1; }
.card-body h2 {
  font-family: 'Fraunces', Georgia, serif;
  font-weight: 400;
  font-size: clamp(1.7rem, 3vw, 2.3rem);
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin: 0 0 0.85rem;
}
.card-body p { color: var(--mist); font-size: 0.95rem; margin: 0; max-width: 36ch; }

.card-foot {
  margin-top: 2rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--line);
  font-size: 0.72rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--dim);
  font-weight: 600;
}
.card-foot .live { color: var(--petal); }

.hub-footer {
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dim);
  font-weight: 600;
}
.hub-footer em {
  font-family: 'Fraunces', serif;
  font-style: italic;
  font-size: 1rem;
  letter-spacing: 0;
  text-transform: none;
  color: var(--cream);
  font-weight: 400;
}
`;
