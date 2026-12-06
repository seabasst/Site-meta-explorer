// Who is behind a sign-up: the email domain's own homepage, its name and meta description.
// ponytail: homepage meta only. Size, vertical or the person need Claude + web search or Apollo/Clay; add when the meta isn't enough.

const FREE_MAIL = new Set([
  'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.se', 'outlook.com', 'outlook.se', 'live.com', 'live.se',
  'msn.com', 'icloud.com', 'me.com', 'mac.com', 'yahoo.com', 'yahoo.se', 'proton.me', 'protonmail.com', 'aol.com',
  'telia.com', 'spray.se', 'bredband.net', 'comhem.se',
]);

const decode = (s: string) => s
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export function companyFromHtml(html: string): string {
  const meta = (name: string) => {
    const tag = html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*>`, 'i'))?.[0];
    return tag?.match(/content=(["'])(.*?)\1/i)?.[2];
  };
  const name = meta('og:site_name') || html.match(/<title[^>]*>([^<]*)/i)?.[1];
  const about = meta('description') || meta('og:description');
  return [name, about].map((s) => s && decode(s)).filter(Boolean).join(': ').slice(0, 500);
}

// The domain comes from a public form, so only plain hostnames go out (no IPs, no localhost). 8 s cap; it runs after the response, so the form never waits on it.
export async function lookupCompany(email: string): Promise<{ website: string; company: string } | null> {
  const domain = email.trim().split('@')[1]?.toLowerCase() ?? '';
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain) || FREE_MAIL.has(domain)) return null;
  const res = await fetch(`https://${domain}`, { signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GenomeSignup/1.0)' } })
    .catch(() => null);
  const html = res?.ok ? await res.text().catch(() => '') : '';
  return { website: res?.ok ? res.url : `https://${domain}`, company: companyFromHtml(html) };
}
