"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/scrollback", label: "Alla" },
  { href: "/scrollback/facebook-ads", label: "Facebook Ads" },
  { href: "/geo-scrollback", label: "GEO" },
];

// Genome's top bar (src/app/dashboard/v3/ui.tsx) with the Scrollback tabs on the right.
export function ScrollbackNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed inset-x-0 top-0 z-[60] border-b border-stone-200/60 bg-[#FAF9F7]/80 backdrop-blur-xl"
      style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="h-6 w-6 rounded-[9px] bg-rose-600" aria-hidden />
          <span className="text-[17px] font-semibold tracking-[-0.03em] text-stone-900">genome</span>
        </Link>
        <span className="hidden text-stone-300 sm:inline" aria-hidden>/</span>
        <Link href="/scrollback" className="hidden text-[15px] font-medium text-stone-600 transition hover:text-stone-900 sm:inline">
          Scrollback
        </Link>
        <span className="flex-1" />
        <div className="flex items-center gap-0.5 rounded-full bg-white p-1 ring-1 ring-stone-200">
          {TABS.map((t) => {
            const active = t.href === "/scrollback" ? pathname === t.href : pathname.startsWith(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition sm:px-4 ${
                  active ? "bg-stone-900 text-white" : "text-stone-500 hover:text-stone-900"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
