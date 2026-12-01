'use strict';
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const out = path.join(__dirname, '..', '.vercel-site');
before(() => { cp.execFileSync('node', [path.join(__dirname, '..', 'scripts', 'build-vercel.js')], { env: { ...process.env, SITE_URL: 'https://www.akdigitalprinters.com' }, stdio: 'ignore' }); });

test('flex banner service page: SEO essentials and scope', () => {
  const h = fs.readFileSync(path.join(out, 'services/flex-banner-printing/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>Flex Banner Printing in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/flex-banner-printing/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  assert.deepEqual(fs.readdirSync(path.join(out, 'services')).filter((n) => fs.statSync(path.join(out, 'services', n)).isDirectory() && n !== 'fonts'), ['flex-banner-printing', 'litho-printing'], 'only the approved service pages exist');
});
test('sitemap lists home + the page; robots allows it', () => {
  const sm = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
  assert.ok(sm.includes('/services/flex-banner-printing/'));
  assert.ok(!fs.readFileSync(path.join(out, 'robots.txt'), 'utf8').includes('Disallow: /services'));
});
test('homepage dropdown: 8 labels, only Flex links to a page', () => {
  const h = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const panel = h.match(/<ul class="nav-dd-panel"[\s\S]*?<\/ul>/)[0];
  assert.equal((panel.match(/<li>/g) || []).length, 8);
  assert.equal((panel.match(/href="\/services\//g) || []).length, 2);
  assert.ok(!/href="\/services\/(?!flex-banner-printing|litho-printing)/.test(h), 'no links to unbuilt service pages');
});

test('litho page: metadata, one H1, JSON-LD, FAQ count, no FAQPage', () => {
  const h = fs.readFileSync(path.join(out, 'services/litho-printing/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>Litho Printing in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/litho-printing/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  assert.ok((h.match(/<details>/g) || []).length >= 8);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  assert.ok(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8').includes('/services/litho-printing/'));
});
