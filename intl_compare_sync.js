/**
 * Idempotently extends data/competitors.json with GCC/GLOBAL vendors (leaving existing 21 India entries untouched)
 * and updates compare/index.html with region filter pills + regional vendor cards.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const COMP_JSON_PATH = path.join(ROOT, 'data', 'competitors.json');
const COMP_HTML_PATH = path.join(ROOT, 'compare', 'index.html');

const NEW_COMPETITORS = [
  {
    name: 'InterSystems TrakCare',
    slug: 'intersystems-trakcare',
    region: 'GCC',
    category: 'GCC Enterprise Hospital Information System',
    short_description: 'Compare Medical365 agile GCC cloud & AI Clinical Scribe against InterSystems TrakCare multi-month enterprise HIS rollouts.',
  },
  {
    name: 'Oracle Health (Cerner)',
    slug: 'oracle-health-cerner',
    region: 'GCC',
    category: 'Global Legacy Enterprise EHR',
    short_description: 'Contrast fast 5-day GCC onboarding, NPHIES/DHPO workflows, and AI Medical Scribe against Cerner Millennium complexity.',
  },
  {
    name: 'MedicaCloudCare',
    slug: 'medicacloudcare',
    region: 'GCC',
    category: 'Middle East Cloud Clinic & HMS',
    short_description: 'Compare built-in Ambient AI Clinical Scribe, offline edge continuity, and WhatsApp patient portals across UAE and KSA.',
  },
  {
    name: 'Insta HMS (GCC)',
    slug: 'insta-hms-gcc',
    region: 'GCC',
    category: 'GCC Polyclinic & Day-Surgery HMS',
    short_description: 'Evaluate modern Arabic RTL workflows, DHPO/Shafafiya/NPHIES RCM, and Ambient AI charting over legacy clinic software.',
  },
  {
    name: 'athenahealth',
    slug: 'athenahealth-outpatient',
    region: 'GLOBAL',
    category: 'US Outpatient EHR & RCM Network',
    short_description: 'Compare flat predictable USD outpatient licensing and native Ambient AI Scribe against percentage-of-collections retainers.',
  },
  {
    name: 'Tebra (Kareo)',
    slug: 'tebra-kareo',
    region: 'GLOBAL',
    category: 'Independent Practice EHR & Billing',
    short_description: 'Contrast unified HIPAA BAA Ambient AI Scribe, SMS intake, and autonomous outpatient billing against stitched clinic tiers.',
  },
];

// 1. Update data/competitors.json additively
const compList = JSON.parse(fs.readFileSync(COMP_JSON_PATH, 'utf8'));
const existingSlugs = new Set(compList.map((c) => c.slug));
for (const entry of NEW_COMPETITORS) {
  if (!existingSlugs.has(entry.slug)) {
    compList.push(entry);
  }
}
fs.writeFileSync(COMP_JSON_PATH, JSON.stringify(compList, null, 2) + '\n', 'utf8');
console.log(`data/competitors.json total entries: ${compList.length}`);

// 2. Update compare/index.html additively with region filters & regional cards
let html = fs.readFileSync(COMP_HTML_PATH, 'utf8');

// Tag existing 21 Indian cards with data-region="in" if not already tagged
html = html.replace(/class="cmp-card"(\s+data-name=)/g, 'class="cmp-card" data-region="in"$1');

const filterButtonsHtml = `<div class="m365-cmp-region-bar" style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px; margin:16px auto 28px; max-width:780px;" role="group" aria-label="Filter comparisons by region">
    <button type="button" class="m365-cmp-region-btn active" data-filter-region="all" style="padding:8px 16px; border-radius:9999px; border:1px solid #1A56DB; background:#1A56DB; color:#fff; font-weight:700; font-size:0.86rem; cursor:pointer;">All Regions (27)</button>
    <button type="button" class="m365-cmp-region-btn" data-filter-region="in" style="padding:8px 16px; border-radius:9999px; border:1px solid #cbd5e1; background:#ffffff; color:#334155; font-weight:700; font-size:0.86rem; cursor:pointer;">India HMS &amp; Clinics (21)</button>
    <button type="button" class="m365-cmp-region-btn" data-filter-region="gcc" style="padding:8px 16px; border-radius:9999px; border:1px solid #cbd5e1; background:#ffffff; color:#334155; font-weight:700; font-size:0.86rem; cursor:pointer;">GCC / Middle East (4)</button>
    <button type="button" class="m365-cmp-region-btn" data-filter-region="global" style="padding:8px 16px; border-radius:9999px; border:1px solid #cbd5e1; background:#ffffff; color:#334155; font-weight:700; font-size:0.86rem; cursor:pointer;">US &amp; Global Outpatient (2)</button>
  </div>`;

if (!html.includes('m365-cmp-region-bar')) {
  html = html.replace(
    'placeholder="Search 21 comparisons (e.g. Practo, HealthPlix, Marg ERP)..."',
    'placeholder="Search 27 global & India comparisons (e.g. TrakCare, athenahealth, Practo, Marg)..."'
  );
  html = html.replace(
    '<!-- Comparison Grid -->',
    filterButtonsHtml + '\n\n  <!-- Comparison Grid -->'
  );
}

const regionalCardsHtml = NEW_COMPETITORS.map((c) => {
  const href = `/compare/medical365-vs-${c.slug}`;
  const regLower = c.region.toLowerCase();
  const badgeText = c.region === 'GCC' ? 'GCC Edition' : 'Global AI';
  return `    <a href="${href}" class="cmp-card" data-region="${regLower}" data-name="${c.name.toLowerCase()}" data-category="${c.category.toLowerCase()}">
      <div>
        <div class="cmp-card-header">
          <span class="cmp-category-tag">${c.category}</span>
          <span class="cmp-ai-pill">${badgeText}</span>
        </div>
        <h3>Medical365 vs ${c.name}</h3>
        <p>${c.short_description}</p>
      </div>
      <div class="cmp-card-footer">
        <span class="cmp-cta-link">View Comparison &rarr;</span>
        <span class="cmp-card-tagline">${c.region} Guide</span>
      </div>
    </a>`;
}).join('\n\n');

if (!html.includes('/compare/medical365-vs-intersystems-trakcare')) {
  const anchor = '  </section>\r\n\r\n  <!-- No Results Message -->';
  const anchorLf = '  </section>\n\n  <!-- No Results Message -->';
  if (html.includes(anchor)) {
    html = html.replace(anchor, '\n\n' + regionalCardsHtml + '\n' + anchor);
  } else {
    html = html.replace(anchorLf, '\n\n' + regionalCardsHtml + '\n' + anchorLf);
  }
}

const newFilterScript = `<!-- Filter Script -->
<script>
  (function() {
    const searchInput = document.getElementById('competitor-search');
    const cards = document.querySelectorAll('.cmp-card');
    const noResults = document.getElementById('no-results');
    const regionBtns = document.querySelectorAll('.m365-cmp-region-btn');
    let activeRegion = 'all';

    function applyFilters() {
      const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
      let visibleCount = 0;
      cards.forEach(card => {
        const name = card.getAttribute('data-name') || '';
        const cat = card.getAttribute('data-category') || '';
        const reg = card.getAttribute('data-region') || 'in';
        const text = card.textContent.toLowerCase();
        const matchesQuery = !q || name.includes(q) || cat.includes(q) || text.includes(q);
        const matchesRegion = activeRegion === 'all' || reg === activeRegion;
        if (matchesQuery && matchesRegion) {
          card.style.display = 'flex';
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });
      if (noResults) noResults.style.display = (visibleCount === 0) ? 'block' : 'none';
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    regionBtns.forEach(btn => {
      btn.addEventListener('click', function() {
        activeRegion = this.getAttribute('data-filter-region') || 'all';
        regionBtns.forEach(b => {
          const isAct = b === this;
          b.classList.toggle('active', isAct);
          b.style.background = isAct ? '#1A56DB' : '#ffffff';
          b.style.color = isAct ? '#ffffff' : '#334155';
          b.style.borderColor = isAct ? '#1A56DB' : '#cbd5e1';
        });
        applyFilters();
      });
    });
  })();
</script>`;

html = html.replace(/<!-- Filter Script -->[\s\S]*?<\/script>/, newFilterScript);
fs.writeFileSync(COMP_HTML_PATH, html, 'utf8');
console.log('Updated compare/index.html with region filter pills and 6 regional comparison cards.');
