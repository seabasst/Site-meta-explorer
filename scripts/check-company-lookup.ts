// node scripts/check-company-lookup.ts  (no network: the guard returns before fetching)
import assert from 'node:assert/strict';
import { companyFromHtml, lookupCompany } from '../src/lib/company-lookup.ts';

assert.equal(
  companyFromHtml(`<title>Ignored</title><meta property="og:site_name" content="Grand Frank"><meta content="Shirts &amp; suits, made in Europe" name="description">`),
  'Grand Frank: Shirts & suits, made in Europe',
);
assert.equal(companyFromHtml(`<title>\n  Ohjay &#8211; Agency </title><meta name="description" content="We're a studio">`), 'Ohjay – Agency: We\'re a studio');
assert.equal(companyFromHtml(''), '');
for (const email of ['a@gmail.com', 'a@169.254.169.254', 'a@localhost', 'a@HOTMAIL.SE']) assert.equal(await lookupCompany(email), null, email);
console.log('ok');
