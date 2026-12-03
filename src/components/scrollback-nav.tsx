"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3 } from "lucide-react";

const TABS = [
  { href: "/scrollback", label: "Alla" },
  { href: "/scrollback/facebook-ads", label: "Facebook Ads" },
  { href: "/geo-scrollback", label: "GEO" },
];

export function ScrollbackNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed top-0 left-0 right-0 z-[60] bg-[#101322]/90 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/scrollback" className="flex items-center gap-2.5 group shrink-0">
          <div className="bg-[#1235e2] p-1.5 rounded-lg text-white transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105">
            <BarChart3 className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="text-[15px] font-semibold text-white tracking-tight">
            Scrollback
          </span>
        </Link>

        <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1">
          {TABS.map((t) => {
            const active =
              pathname === t.href ||
              (t.href === "/scrollback/facebook-ads" && pathname.startsWith("/scrollback/facebook-ads"));
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "text-[13px] font-medium px-3 sm:px-4 py-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                  active
                    ? "bg-[#1235e2] text-white"
                    : "text-slate-400 hover:text-white",
                ].join(" ")}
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
