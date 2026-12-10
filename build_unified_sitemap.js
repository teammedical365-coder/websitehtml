/**
 * Medical365 Sitemap Index Manager (Option B Architecture)
 * - Validates zero duplicate URLs and zero .html URLs across:
 *   1. sitemap-main.xml (unchanged)
 *   2. sitemap-locations.xml (unchanged)
 *   3. sitemap-intl.xml (Tier 1 GCC, Tier 2 SEA/Africa, Tier 3 US/UK, Regional /compare/)
 * - Writes clean <sitemapindex> to sitemap.xml referencing all 3 child sitemaps.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const NS = 'http://www.sitemaps.org/schemas/sitemap/0.9';

function parseUrlset(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const xml = fs.readFileSync(filePath, 'utf8');
  const matches = xml.match(/<loc>([^<]+)<\/loc>/g) || [];
  return matches.map((m) => m.replace(/<\/?loc>/g, '').trim()).filter(Boolean);
}

function buildSitemapIntl() {
  const pagesData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'intl_pages.json'), 'utf8'));
  const pages = Array.isArray(pagesData.pages) ? pagesData.pages : [];
  const today = '2026-12-10';

  const urls = Array.from(new Set(pages.map((p) => p.canonical_url))).sort();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset xmlns="${NS}">`,
  ];
  for (const loc of urls) {
    if (loc.endsWith('.html')) {
      throw new Error(`Invalid .html extension in international URL: ${loc}`);
    }
    const priority = loc.includes('/compare/') ? '0.85' : '0.9';
    lines.push(
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${priority}</priority>`,
      '  </url>'
    );
  }
  lines.push('</urlset>');
  const outPath = path.join(ROOT, 'sitemap-intl.xml');
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
  return urls;
}

function run() {
  const mainUrls = parseUrlset(path.join(ROOT, 'sitemap-main.xml'));
  const locUrls = parseUrlset(path.join(ROOT, 'sitemap-locations.xml'));
  const intlUrls = buildSitemapIntl();

  const seen = new Map();
  const children = [
    ['sitemap-main.xml', mainUrls],
    ['sitemap-locations.xml', locUrls],
    ['sitemap-intl.xml', intlUrls],
  ];

  const dupes = [];
  const htmlUrls = [];

  for (const [fname, list] of children) {
    const fileSet = new Set();
    for (const u of list) {
      if (u.endsWith('.html')) htmlUrls.push(`${fname}: ${u}`);
      if (fileSet.has(u)) dupes.push(`${fname} internal dup: ${u}`);
      fileSet.add(u);
      if (seen.has(u)) {
        dupes.push(`Overlap (${seen.get(u)} & ${fname}): ${u}`);
      } else {
        seen.set(u, fname);
      }
    }
  }

  if (htmlUrls.length > 0 || dupes.length > 0) {
    console.error('Sitemap validation failed:');
    htmlUrls.forEach((e) => console.error('  .html:', e));
    dupes.forEach((e) => console.error('  dup:', e));
    process.exit(1);
  }

  const indexXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<sitemapindex xmlns="${NS}">`,
    '  <sitemap>',
    '    <loc>https://www.medical365.in/sitemap-main.xml</loc>',
    '    <lastmod>2026-12-01</lastmod>',
    '  </sitemap>',
    '  <sitemap>',
    '    <loc>https://www.medical365.in/sitemap-locations.xml</loc>',
    '    <lastmod>2026-12-01</lastmod>',
    '  </sitemap>',
    '  <sitemap>',
    '    <loc>https://www.medical365.in/sitemap-intl.xml</loc>',
    '    <lastmod>2026-12-10</lastmod>',
    '  </sitemap>',
    '</sitemapindex>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), indexXml, 'utf8');
  console.log(
    `Updated sitemap.xml (<sitemapindex>): main=${mainUrls.length}, locations=${locUrls.length}, intl=${intlUrls.length}, total=${seen.size}, overlaps=0`
  );
}

if (require.main === module) {
  run();
}
