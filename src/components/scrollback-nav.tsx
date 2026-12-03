"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/scrollback", label: "Alla" },
  { href: "/scrollback/facebook-ads", label: "Facebook Ads" },
  { href: "/geo-scrollback", label: "GEO" },
];

export function ScrollbackNav() {
  const pathname = usePathname();
  return (
    <>
      <nav className="sb-nav" aria-label="Scrollback-sektioner">
        <Link href="/scrollback" className="sb-nav-brand">
          Scrollback<span>· KiriMedia</span>
        </Link>
        <div className="sb-nav-tabs">
          {TABS.map((t) => {
            const active = pathname === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`sb-nav-tab${active ? " active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <style jsx global>{`
        .sb-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 60;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.85rem max(20px, env(safe-area-inset-left, 0px)) 0.85rem max(20px, env(safe-area-inset-left, 0px));
          background: rgba(15, 42, 31, 0.72);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(244, 236, 216, 0.1);
          font-family: "Inter", system-ui, sans-serif;
        }
        .sb-nav-brand {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1rem;
          font-weight: 500;
          color: #f4ecd8;
          text-decoration: none;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }
        .sb-nav-brand span {
          color: rgba(244, 236, 216, 0.4);
          font-style: italic;
          font-weight: 400;
          margin-left: 0.4rem;
          font-size: 0.85rem;
        }
        .sb-nav-tabs {
          display: flex;
          gap: 0.25rem;
          background: rgba(244, 236, 216, 0.06);
          border: 1px solid rgba(244, 236, 216, 0.1);
          border-radius: 999px;
          padding: 3px;
        }
        .sb-nav-tab {
          padding: 0.4rem 0.9rem;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: rgba(244, 236, 216, 0.65);
          text-decoration: none;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .sb-nav-tab:hover { color: #f4ecd8; }
        .sb-nav-tab.active {
          background: #e85a5a;
          color: #fff;
        }
        @media (max-width: 560px) {
          .sb-nav { padding: 0.65rem 14px; }
          .sb-nav-brand span { display: none; }
          .sb-nav-tab { padding: 0.35rem 0.7rem; font-size: 0.72rem; }
        }
      `}</style>
    </>
  );
}
