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
  assert.deepEqual(fs.readdirSync(path.join(out, 'services')).filter((n) => fs.statSync(path.join(out, 'services', n)).isDirectory() && n !== 'fonts'), ['flex-banner-printing', 'led-light-boards', 'litho-printing', 'photo-printing-frames', 'shop-name-boards', 'vinyl-printing-stickers', 'xerox-colour-xerox'], 'only the approved service pages exist');
});
test('sitemap lists home + the page; robots allows it', () => {
  const sm = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
  assert.ok(sm.includes('/services/flex-banner-printing/'));
  assert.ok(!fs.readFileSync(path.join(out, 'robots.txt'), 'utf8').includes('Disallow: /services'));
});
test('homepage dropdown: 8 labels, only built pages link', () => {
  const h = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const panel = h.match(/<ul class="nav-dd-panel"[\s\S]*?<\/ul>/)[0];
  assert.equal((panel.match(/<li>/g) || []).length, 8);
  assert.equal((panel.match(/href="\/services\//g) || []).length, 7);
  assert.ok(!/href="\/services\/(?!flex-banner-printing|litho-printing|photo-printing-frames|shop-name-boards|led-light-boards|vinyl-printing-stickers|xerox-colour-xerox)/.test(h), 'no links to unbuilt service pages');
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

test('photo page: metadata, one H1, JSON-LD, FAQ count, no FAQPage, links', () => {
  const h = fs.readFileSync(path.join(out, 'services/photo-printing-frames/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>Photo Printing &amp; Frames in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/photo-printing-frames/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  assert.ok((h.match(/<details>/g) || []).length >= 8);
  const types = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((x) => x['@type']));
  assert.deepEqual(types, ['BreadcrumbList', 'Service']);
  for (const l of ['/services/flex-banner-printing/', '/services/litho-printing/', 'tel:+919585232399', 'maps.app.goo.gl/gnjBeE8WZoC1XLX36']) assert.ok(h.includes(l), l);
  assert.ok(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8').includes('/services/photo-printing-frames/'));
});

test('shop name boards page: metadata, one H1, JSON-LD, FAQ count, no FAQPage, links', () => {
  const h = fs.readFileSync(path.join(out, 'services/shop-name-boards/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>Shop Name Boards in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/shop-name-boards/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  assert.ok((h.match(/<details>/g) || []).length >= 8);
  const types = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((x) => x['@type']));
  assert.deepEqual(types, ['BreadcrumbList', 'Service']);
  for (const l of ['/services/flex-banner-printing/', '/services/litho-printing/', '/services/photo-printing-frames/', 'tel:+919585232399', 'maps.app.goo.gl/gnjBeE8WZoC1XLX36']) assert.ok(h.includes(l), l);
  assert.ok(!/href="\/services\/(led|vinyl|xerox|posters)/.test(h), 'no links to unbuilt pages');
  assert.ok(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8').includes('/services/shop-name-boards/'));
});

test('led light boards page: metadata, one H1, JSON-LD, FAQ count, no FAQPage, links', () => {
  const h = fs.readFileSync(path.join(out, 'services/led-light-boards/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>LED &amp; Light Boards in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/led-light-boards/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  assert.ok((h.match(/<details>/g) || []).length >= 8);
  const types = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((x) => x['@type']));
  assert.deepEqual(types, ['BreadcrumbList', 'Service']);
  for (const l of ['/services/shop-name-boards/', '/services/flex-banner-printing/', '/services/litho-printing/', '/services/photo-printing-frames/', 'tel:+919585232399', 'maps.app.goo.gl/gnjBeE8WZoC1XLX36']) assert.ok(h.includes(l), l);
  assert.ok(!/href="\/services\/(vinyl|xerox|posters)/.test(h), 'no links to unbuilt pages');
  assert.ok(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8').includes('/services/led-light-boards/'));
});

test('vinyl stickers page: metadata, one H1, JSON-LD, FAQ count, no FAQPage, links', () => {
  const h = fs.readFileSync(path.join(out, 'services/vinyl-printing-stickers/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>Vinyl Printing &amp; Stickers in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/vinyl-printing-stickers/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  assert.ok((h.match(/<details>/g) || []).length >= 8);
  const types = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((x) => x['@type']));
  assert.deepEqual(types, ['BreadcrumbList', 'Service']);
  for (const l of ['/services/shop-name-boards/', '/services/led-light-boards/', '/services/flex-banner-printing/', '/services/litho-printing/', '/services/photo-printing-frames/', 'tel:+919585232399', 'maps.app.goo.gl/gnjBeE8WZoC1XLX36']) assert.ok(h.includes(l), l);
  assert.ok(!/href="\/services\/(xerox|posters)/.test(h), 'no links to unbuilt pages');
  assert.ok(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8').includes('/services/vinyl-printing-stickers/'));
});

test('xerox page: metadata, one H1, JSON-LD, FAQ count, no FAQPage, links', () => {
  const h = fs.readFileSync(path.join(out, 'services/xerox-colour-xerox/index.html'), 'utf8');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(h.includes('<title>Xerox &amp; Colour Xerox in Suranam, Ilayankudi | AK Digital Printing</title>'));
  assert.ok(h.includes('rel="canonical" href="https://www.akdigitalprinters.com/services/xerox-colour-xerox/"'));
  assert.ok(!/name="keywords"/i.test(h) && !/FAQPage/.test(h) && !h.includes('%%'));
  assert.ok((h.match(/<details>/g) || []).length >= 8);
  const types = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((x) => x['@type']));
  assert.deepEqual(types, ['BreadcrumbList', 'Service']);
  for (const l of ['/services/litho-printing/', '/services/flex-banner-printing/', '/services/photo-printing-frames/', '/services/vinyl-printing-stickers/', 'tel:+919585232399', 'maps.app.goo.gl/gnjBeE8WZoC1XLX36']) assert.ok(h.includes(l), l);
  assert.ok(!/href="\/services\/posters/.test(h), 'no links to unbuilt pages');
  assert.ok(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8').includes('/services/xerox-colour-xerox/'));
});
