import Link from "next/link";
import { ScrollbackNav } from "@/components/scrollback-nav";

export const metadata = {
  title: "Scrollback · Genome",
  description: "Årets prestationer, berättade som en scrollback. Facebook Ads och GEO.",
};

export default function ScrollbackHub() {
  return (
    <>
      <ScrollbackNav />
      <main className="relative min-h-screen bg-[#101322] overflow-hidden">
        {/* Ambient gradient orbs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[#1235e2]/8 blur-[120px]" />
          <div className="absolute bottom-[-30%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#1235e2]/5 blur-[100px]" />
          <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-[#1235e2]/3 blur-[80px]" />
        </div>

        {/* Noise */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03] z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-20 max-w-7xl mx-auto px-6 pt-32 pb-20 min-h-screen flex items-center">
          <div className="w-full">
            <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.15em] font-medium text-[#1235e2] bg-[#1235e2]/10 border border-[#1235e2]/20 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1235e2]" />
              Scrollback · 2026
            </span>

            <h1 className="font-serif italic text-4xl md:text-6xl lg:text-7xl tracking-tighter leading-[0.95] text-white mb-6 max-w-[14ch]">
              Året som siffror —{" "}
              <span className="text-[#1235e2]">fast snyggt</span>.
            </h1>

            <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-[55ch] mb-16">
              Spotify Wrapped för resultat. Välj vilken berättelse ni vill se först.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
              {/* Facebook Ads */}
              <Link
                href="/scrollback/facebook-ads"
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 hover:border-white/20 hover:bg-white/[0.04] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] min-h-[320px] flex flex-col"
              >
                <div className="absolute top-[-30%] right-[-20%] w-[400px] h-[400px] rounded-full bg-[#1235e2]/10 blur-[80px] group-hover:bg-[#1235e2]/15 transition-colors duration-500" />
                <div className="relative flex items-center justify-between mb-8">
                  <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.15em] font-semibold text-[#1235e2] bg-[#1235e2]/15 border border-[#1235e2]/25">
                    Facebook Ads
                  </span>
                  <svg className="w-5 h-5 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" viewBox="0 0 14 14" fill="none">
                    <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="relative flex-1">
                  <h2 className="font-serif italic text-2xl md:text-3xl text-white tracking-tight leading-tight mb-3">
                    Så här annonserade ni.
                  </h2>
                  <p className="text-slate-400 text-[15px] leading-relaxed max-w-[36ch]">
                    Volym, räckvidd, toppannonsen, formatfördelning och månadsrytm —
                    direkt från Meta Ad Library.
                  </p>
                </div>
                <div className="relative mt-8 pt-5 border-t border-white/10 text-[11px] uppercase tracking-[0.15em] font-semibold text-emerald-400">
                  ● Live · Desenio demo
                </div>
              </Link>

              {/* GEO */}
              <Link
                href="/geo-scrollback"
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 hover:border-white/20 hover:bg-white/[0.04] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] min-h-[320px] flex flex-col"
              >
                <div className="absolute top-[-30%] right-[-20%] w-[400px] h-[400px] rounded-full bg-[#f59e0b]/10 blur-[80px] group-hover:bg-[#f59e0b]/15 transition-colors duration-500" />
                <div className="relative flex items-center justify-between mb-8">
                  <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.15em] font-semibold text-[#f59e0b] bg-[#f59e0b]/15 border border-[#f59e0b]/25">
                    GEO
                  </span>
                  <svg className="w-5 h-5 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" viewBox="0 0 14 14" fill="none">
                    <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="relative flex-1">
                  <h2 className="font-serif italic text-2xl md:text-3xl text-white tracking-tight leading-tight mb-3">
                    Så här syntes ni i AI.
                  </h2>
                  <p className="text-slate-400 text-[15px] leading-relaxed max-w-[36ch]">
                    Omnämnanden i Google AI och ChatGPT, share of voice mot
                    konkurrenter, vinnarsidor och innehållsvall.
                  </p>
                </div>
                <div className="relative mt-8 pt-5 border-t border-white/10 text-[11px] uppercase tracking-[0.15em] font-semibold text-emerald-400">
                  ● Live · Blomsterlandet demo
                </div>
              </Link>
            </div>

            <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-slate-500">
              Powered by GEO Pulse ·{" "}
              <span className="font-serif italic text-[13px] text-slate-300 tracking-normal normal-case">
                Levererad av KiriMedia
              </span>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
