import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollbackNav } from "@/components/scrollback-nav";
import { Ghost } from "@/app/dashboard/v3/ui";
import { ScrollbackBackdrop } from "@/components/scrollback-backdrop";

export const metadata = {
  title: "Scrollback · Genome",
  description: "Årets prestationer, berättade som en scrollback. Facebook Ads och GEO.",
};

const STORIES = [
  {
    href: "/scrollback/facebook-ads",
    tag: "Facebook Ads",
    title: "Så här annonserade ni.",
    body: "Veckorytm, epoker, topp 5, närmaste rival och annonsprofil för nordiska märken. Direkt från Meta Ad Library.",
    status: "Live · nordiska märken",
  },
  {
    href: "/geo-scrollback",
    tag: "GEO",
    title: "Så här syntes ni i AI.",
    body: "Omnämnanden i Google AI, share of voice mot konkurrenter och sidorna som AI citerar mest.",
    status: "Live · 10 svenska märken",
  },
];

// Same look as the Genome front page (src/app/dashboard/v3): paper, stone, rose, Geist, the ghost.
export default function ScrollbackHub() {
  return (
    <div className="min-h-[100dvh] bg-[#FAF9F7] text-stone-900 antialiased" style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <ScrollbackNav />
      <main className="relative overflow-hidden px-4 pb-20 pt-28 md:px-6 md:pt-36">
        <ScrollbackBackdrop />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(55%_60%_at_50%_0%,#ffe4e6_0%,rgba(250,249,247,0)_70%)]" />
        <div className="relative mx-auto flex max-w-5xl flex-col items-center text-center">
          <Ghost className="h-16 w-14 text-stone-900 drop-shadow-[0_12px_14px_rgba(28,25,23,0.25)] animate-[ghost-float_4s_ease-in-out_infinite] motion-reduce:animate-none md:h-20 md:w-[70px]" />
          <span className="mt-6 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-stone-600 ring-1 ring-stone-200/80">Scrollback · 2026</span>
          <h1 className="mt-6 max-w-3xl text-balance text-[40px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[64px]">
            Flödet glömmer. <span className="text-rose-600">Vi gjorde inte det.</span>
          </h1>
          <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-stone-500 md:text-lg">
            Spotify Wrapped för resultat. Välj vilken berättelse ni vill se först.
          </p>
        </div>

        <div className="relative mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {STORIES.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="group flex min-h-[280px] flex-col rounded-[28px] bg-white p-7 ring-1 ring-stone-200/80 transition hover:shadow-[0_30px_60px_-30px_rgba(28,25,23,0.35)] hover:ring-rose-200 md:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600 ring-1 ring-rose-100">{s.tag}</span>
                <ArrowRight size={18} className="text-stone-300 transition group-hover:translate-x-1 group-hover:text-rose-600" />
              </div>
              <h2 className="mt-8 text-2xl font-semibold tracking-[-0.03em] md:text-[28px]">{s.title}</h2>
              <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-stone-500">{s.body}</p>
              <span className="flex-1" />
              <div className="mt-8 flex items-center gap-2 border-t border-stone-100 pt-5 text-xs font-medium text-stone-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                {s.status}
              </div>
            </Link>
          ))}
        </div>

        <p className="relative mx-auto mt-14 max-w-5xl text-center text-xs text-stone-400">Genome by KiriMedia</p>
      </main>
    </div>
  );
}
