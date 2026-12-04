'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Search } from 'lucide-react';
import { ScrollbackNav } from '@/components/scrollback-nav';
import { Ghost } from '@/app/dashboard/v3/ui';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

type Copy = { base: string; tag: string; title: string; lead: React.ReactNode; product: string; source: React.ReactNode };

// Shared by the Facebook Ads and GEO list pages; `copy` defaults to the Facebook Ads wording.
export function Landing({ brands, copy }: { brands: { slug: string; name: string }[]; copy?: Copy }) {
  const c = copy ?? {
    base: '/scrollback/facebook-ads', tag: 'Scrollback 2026 · Facebook Ads', title: 'Ditt år i annonser.', product: 'Scrollback 2026',
    lead: <>Veckorytm, epoker, topp 5, din närmaste rival och din annonsprofil. Vi har räknat på {brands.length} nordiska
      märken i Meta Ad Library, 1 januari till 30 november 2026.</>,
    source: <>Källa: Meta Ad Library, annonser som visats i EU och Storbritannien. Ad Library visar inte spend eller ROAS,
      så Scrollback 2026 handlar om volym, rytm, räckvidd och marknader.</>,
  };
  const [q, setQ] = useState('');
  const hits = brands.filter((b) => norm(b.name).includes(norm(q.trim())));

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F7] text-stone-900 antialiased" style={{ fontFamily: 'var(--font-geist-sans), system-ui, sans-serif' }}>
      <ScrollbackNav />
      <main className="relative overflow-hidden px-4 pb-24 pt-28 md:px-6 md:pt-36">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(55%_60%_at_50%_0%,#ffe4e6_0%,rgba(250,249,247,0)_70%)]" />
        <section className="relative mx-auto flex max-w-5xl flex-col items-center text-center">
          <Ghost className="h-16 w-14 text-stone-900 drop-shadow-[0_12px_14px_rgba(28,25,23,0.25)] animate-[ghost-float_4s_ease-in-out_infinite] motion-reduce:animate-none md:h-20 md:w-[70px]" />
          <span className="mt-6 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-stone-600 ring-1 ring-stone-200/80">{c.tag}</span>
          <h1 className="mt-6 max-w-3xl text-balance text-[40px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[64px]">{c.title}</h1>
          <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-stone-500 md:text-lg">
            {c.lead}
          </p>
          <label className="mt-10 flex w-full max-w-2xl items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-left shadow-[0_20px_50px_-24px_rgba(28,25,23,0.35)] ring-1 ring-stone-200 transition focus-within:ring-2 focus-within:ring-rose-500">
            <Search size={18} className="shrink-0 text-stone-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sök ditt märke" aria-label="Sök ditt märke"
              className="w-full bg-transparent py-3 text-[16px] outline-none placeholder:text-stone-400" />
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-rose-600 text-white" aria-hidden><ArrowRight size={18} /></span>
          </label>
        </section>

        <section className="relative mx-auto mt-12 max-w-5xl" aria-labelledby="find">
          <h2 id="find" className="sr-only">Märken</h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {hits.map((b) => (
              <li key={b.slug}>
                <Link href={`${c.base}/${b.slug}`}
                  className="group flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-[15px] font-medium ring-1 ring-stone-200/80 transition hover:ring-rose-300">
                  {b.name}
                  <ArrowRight size={16} className="text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-rose-600" />
                </Link>
              </li>
            ))}
          </ul>
          {hits.length === 0 && <p className="mt-2 text-center text-[15px] text-stone-500">Inget märke heter så än. Be om ditt nedan.</p>}
        </section>

        <Request product={c.product} />

        <p className="relative mx-auto mt-16 max-w-xl text-center text-xs leading-relaxed text-stone-400">
          {c.source}
        </p>
      </main>
    </div>
  );
}

// Lands in the same Notion sign-up database as the rest of Genome; nothing is mailed automatically.
function Request({ product }: { product: string }) {
  const [brand, setBrand] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!brand.trim()) { setError('Skriv vilket märke det gäller.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Skriv en giltig e-postadress.'); return; }
    setState('sending'); setError('');
    try {
      const r = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, topic: `${product}: ${brand.trim()}` }),
      });
      if (!r.ok) throw new Error('Det gick inte att skicka. Försök igen.');
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Det gick inte att skicka. Försök igen.');
      setState('idle');
    }
  }

  return (
    <section className="relative mx-auto mt-20 max-w-xl rounded-[28px] bg-white p-7 ring-1 ring-stone-200/80 md:p-9" aria-labelledby="ask">
      {state === 'done' ? (
        <div>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-rose-600"><Check size={20} /></span>
          <h2 className="mt-5 text-xl font-semibold tracking-tight">Tack, vi har fått det</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
            Vi hör av oss till <b className="font-medium text-stone-900">{email}</b> när {product} för {brand.trim()} är klar.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <h2 id="ask" className="text-2xl font-semibold leading-tight tracking-[-0.02em]">Saknas ditt märke?</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
            Säg vilket märke och vilka konkurrenter ni vill jämföras med, så tar vi fram er {product}.
          </p>
          <label htmlFor="r-brand" className="mt-6 block text-sm font-medium text-stone-700">Märke och konkurrenter</label>
          <input id="r-brand" value={brand} onChange={(e) => { setBrand(e.target.value); setError(''); }} required
            placeholder="Mitt märke, konkurrent 1, konkurrent 2"
            className="mt-2 w-full rounded-2xl bg-stone-50 px-4 py-3.5 text-[15px] outline-none ring-1 ring-stone-200 transition placeholder:text-stone-400 focus:bg-white focus:ring-2 focus:ring-rose-500" />
          <label htmlFor="r-email" className="mt-4 block text-sm font-medium text-stone-700">E-post</label>
          <input id="r-email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} required
            placeholder="du@foretag.se"
            className="mt-2 w-full rounded-2xl bg-stone-50 px-4 py-3.5 text-[15px] outline-none ring-1 ring-stone-200 transition placeholder:text-stone-400 focus:bg-white focus:ring-2 focus:ring-rose-500" />
          {error && <p className="mt-2 text-sm text-rose-700" role="alert">{error}</p>}
          <button type="submit" disabled={state === 'sending'}
            className="mt-5 w-full rounded-full bg-rose-600 py-3.5 text-[15px] font-medium text-white transition hover:bg-rose-700 active:scale-[0.99] disabled:opacity-60">
            {state === 'sending' ? 'Skickar…' : `Be om er ${product}`}
          </button>
        </form>
      )}
    </section>
  );
}
