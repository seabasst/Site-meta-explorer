import Link from "next/link";
import { ScrollbackNav } from "@/components/scrollback-nav";

export const metadata = {
  title: "Facebook Ads Scrollback · Snart",
};

export default function FacebookAdsScrollback() {
  return (
    <>
      <ScrollbackNav />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..700,0..100;1,9..144,300..700,0..100&family=Inter:wght@400;500;600;700&display=swap"
      />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            html, body { background: #0f2a1f; margin: 0; padding: 0; color: #f4ecd8; font-family: 'Inter', system-ui, sans-serif; }
            .cs {
              min-height: 100vh;
              background: radial-gradient(ellipse at 30% 20%, rgba(31, 92, 184, 0.25) 0%, transparent 55%), #0f2a1f;
              display: flex; align-items: center; justify-content: center;
              padding: 7rem 24px 4rem;
              text-align: center;
            }
            .cs .eyebrow { font-size: 0.72rem; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(244,236,216,0.5); font-weight: 600; margin-bottom: 1.5rem; }
            .cs h1 { font-family: 'Fraunces', Georgia, serif; font-weight: 300; font-size: clamp(2.6rem, 7vw, 5rem); line-height: 1; letter-spacing: -0.03em; margin: 0 0 1rem; text-wrap: balance; max-width: 18ch; }
            .cs h1 em { font-style: italic; color: #b6d1ff; font-weight: 400; }
            .cs p { color: rgba(244,236,216,0.72); font-size: 1.1rem; max-width: 46ch; margin: 0 auto 2.5rem; }
            .cs a { display: inline-block; padding: 0.9rem 1.6rem; border: 1px solid rgba(244,236,216,0.25); border-radius: 999px; color: #f4ecd8; text-decoration: none; font-size: 0.85rem; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; transition: all 0.2s ease; }
            .cs a:hover { background: rgba(244,236,216,0.08); border-color: rgba(244,236,216,0.5); }
          `,
        }}
      />
      <main className="cs">
        <div>
          <div className="eyebrow">Facebook Ads Scrollback</div>
          <h1>
            Bygger <em>berättelsen</em>.
          </h1>
          <p>
            Facebook Ads Scrollback är under produktion. Spend, hooks, formatfördelning,
            top-ads och stängningsrytm — berättat som en scrollbar wrapped.
          </p>
          <Link href="/geo-scrollback">Se GEO Scrollback under tiden →</Link>
        </div>
      </main>
    </>
  );
}
