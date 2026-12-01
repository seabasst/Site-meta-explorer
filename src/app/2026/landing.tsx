'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Search } from 'lucide-react';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

export function Landing({ brands }: { brands: { slug: string; name: string }[] }) {
  const [q, setQ] = useState('');
  const hits = brands.filter((b) => norm(b.name).includes(norm(q.trim())));

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F7] text-stone-900 antialiased" style={{ fontFamily: 'var(--font-geist-sans), system-ui, sans-serif' }}>
      <header className="mx-auto flex h-16 max-w-5xl items-center gap-2.5 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="h-6 w-6 rounded-[9px] bg-rose-600" aria-hidden />
          <span className="text-[17px] font-semibold tracking-[-0.03em]">genome</span>
          <span className="text-xs text-stone-400">by KiriMedia</span>
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 md:px-6">
        <section className="pt-12 md:pt-20">
          <div className="text-xs font-medium uppercase tracking-[0.16em] text-rose-600">Genome 2026</div>
          <h1 className="mt-4 max-w-3xl text-[44px] font-semibold leading-[1.02] tracking-[-0.04em] md:text-[72px]">Ditt år i annonser.</h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-stone-600">
            Hur många annonser startade ni, vilken dag var störst, vilken annons gick längst och var stack ni ut?
            Vi har räknat på {brands.length} svenska D2C-märken i Meta Ad Library, 1 januari till 30 november 2026.
          </p>
        </section>

        <section className="mt-12" aria-labelledby="find">
          <h2 id="find" className="sr-only">Hitta ditt märke</h2>
          <label className="flex max-w-xl items-center gap-3 rounded-full bg-white px-5 py-4 ring-1 ring-stone-200 transition focus-within:ring-2 focus-within:ring-rose-500">
            <Search size={18} className="text-stone-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sök ditt märke" aria-label="Sök ditt märke"
              className="w-full bg-transparent text-[16px] outline-none placeholder:text-stone-400" />
          </label>
          <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {hits.map((b) => (
              <li key={b.slug}>
                <Link href={`/2026/${b.slug}`}
                  className="group flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-[15px] font-medium ring-1 ring-stone-200/80 transition hover:ring-rose-300">
                  {b.name}
                  <ArrowRight size={16} className="text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-rose-600" />
                </Link>
              </li>
            ))}
          </ul>
          {hits.length === 0 && <p className="mt-6 text-[15px] text-stone-500">Inget märke heter så än. Be om ditt nedan.</p>}
        </section>

        <Request />

        <p className="mt-16 max-w-xl text-[13px] leading-relaxed text-stone-500">
          Källa: Meta Ad Library, annonser som visats i EU och Storbritannien. Ad Library visar inte spend eller ROAS,
          så Genome 2026 handlar om volym, rytm, räckvidd och marknader.
        </p>
      </main>
    </div>
  );
}

// Lands in the same Notion sign-up database as the rest of Genome; nothing is mailed automatically.
function Request() {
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
        body: JSON.stringify({ email, topic: `Genome 2026: ${brand.trim()}` }),
      });
      if (!r.ok) throw new Error('Det gick inte att skicka. Försök igen.');
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Det gick inte att skicka. Försök igen.');
      setState('idle');
    }
  }

  return (
    <section className="mt-20 max-w-xl rounded-[28px] bg-white p-7 ring-1 ring-stone-200/80 md:p-9" aria-labelledby="ask">
      {state === 'done' ? (
        <div>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-rose-600"><Check size={20} /></span>
          <h2 className="mt-5 text-xl font-semibold tracking-tight">Tack, vi har fått det</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
            Vi hör av oss till <b className="font-medium text-stone-900">{email}</b> när Genome 2026 för {brand.trim()} är klart.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <h2 id="ask" className="text-2xl font-semibold leading-tight tracking-[-0.02em]">Saknas ditt märke?</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
            Säg vilket märke och vilka konkurrenter ni vill jämföras med, så tar vi fram ert Genome 2026.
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
            {state === 'sending' ? 'Skickar…' : 'Be om ert Genome 2026'}
          </button>
        </form>
      )}
    </section>
  );
}
