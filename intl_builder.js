/**
 * Medical365 International Page Generator (Step 2+ Architecture)
 * Reads:  templates/intl-base.html + data/intl_pages.json
 * Emits:  Extension-safe HTML files at root (or subpaths) cleanly without modifying India pages.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const TEMPLATE_PATH = path.join(ROOT, 'templates', 'intl-base.html');
const DATA_PATH = path.join(ROOT, 'data', 'intl_pages.json');

function toRelImg(imgName) {
  if (!imgName) return 'img/features/opd.webp';
  if (imgName.includes('/')) return imgName;
  if (imgName === 'medical365_dashboard_v2.webp' || imgName === 'secure_cloud_isometric.webp') {
    return `img/redesign/${imgName}`;
  }
  return `img/features/${imgName}`;
}

const IMG_DIMS = {
  'img/redesign/medical365_dashboard_v2.webp': [1024, 1024],
  'img/features/opd.webp': [1376, 768],
  'img/features/ipd.webp': [1376, 768],
  'img/features/lab.webp': [1376, 768],
  'img/features/emr.webp': [1376, 768],
  'img/features/pharmacy.webp': [1376, 768],
  'img/redesign/secure_cloud_isometric.webp': [1024, 1024],
  'img/features/billing.webp': [1376, 768],
};

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRegionSwitcher(page) {
  const regions = [
    { code: 'IN', label: 'India', href: 'https://www.medical365.in/' },
    { code: 'AE', label: 'UAE', href: '/hospital-management-software-uae' },
    { code: 'SA', label: 'Saudi Arabia', href: '/hospital-management-software-saudi-arabia' },
    { code: 'QA', label: 'Qatar', href: '/hospital-management-software-qatar' },
    { code: 'OM', label: 'Oman', href: '/hospital-management-software-oman' },
    { code: 'GLOBAL', label: 'Global AI', href: '/ai-medical-scribe-gcc' },
  ];

  const linksHtml = regions
    .map((r) => {
      const activeCls = page.region_code === r.code ? ' active' : '';
      return `<a href="${r.href}" class="m365-intl-region-link${activeCls}">${r.label}</a>`;
    })
    .join('\n          ');

  const rtlBtnHtml = page.rtl_toggle
    ? `<button type="button" class="m365-intl-rtl-btn" data-rtl-toggle data-rtl-supported="true" aria-pressed="false">العربية (RTL View)</button>`
    : '';

  return `<div class="m365-intl-topbar" role="region" aria-label="Region and Language Switcher">
      <div class="m365-intl-topbar-inner">
        <div class="m365-intl-regions">
          <span class="m365-intl-region-label">Region:</span>
          ${linksHtml}
        </div>
        <div class="m365-intl-controls">
          <span class="m365-intl-badge-inline">${escapeAttr(page.compliance_short || 'Cloud HIMS')} • ${escapeAttr(page.currency_code || 'USD')}</span>
          ${rtlBtnHtml}
        </div>
      </div>
    </div>`;
}

function buildIntlHeader(page, assetPrefix) {
  const switcherHtml = buildRegionSwitcher(page);
  return `<div class="mobile-overlay" id="mobile-overlay" aria-hidden="true"></div>
  <header class="main-header" id="main-header">
    ${switcherHtml}
    <div class="header-container">
      <div class="logo">
        <a href="${page.canonical_url}" aria-label="Medical365 International Home">
          <img src="${assetPrefix}medical365fav.webp" alt="Medical365 Global Logo" width="42" height="42">
          <span class="logo-text">MEDICAL<span>365</span></span>
        </a>
      </div>

      <button class="mobile-menu-toggle" id="mobile-toggle" aria-label="Open navigation menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>

      <nav class="main-nav" id="main-nav" aria-label="International Primary Navigation">
        <div class="mobile-drawer-header">
          <div class="mobile-drawer-logo">
            <img src="${assetPrefix}medical365fav.webp" alt="Medical365 Logo" width="32" height="32">
            <span>MEDICAL<span>365</span></span>
          </div>
          <button class="mobile-close-btn" id="close-menu" aria-label="Close navigation menu">×</button>
        </div>

        <div class="mobile-nav-scroll">
          <ul class="nav-list">
            <li class="nav-item dropdown">
              <button class="nav-link solutions-toggle" aria-expanded="false">
                Global Solutions <span class="chevron">▾</span>
              </button>
              <div class="mega-menu" id="mega-menu-content">
                <div class="mega-menu-container">
                  <div class="mega-tabs" role="tablist">
                    <button class="tab-btn active" role="tab" aria-selected="true" data-target="intl-gcc">GCC &amp; Middle East</button>
                    <button class="tab-btn" role="tab" aria-selected="false" data-target="intl-ai">AI Clinical Wedge</button>
                    <button class="tab-btn" role="tab" aria-selected="false" data-target="intl-modules">Core Modules</button>
                  </div>
                  <div class="mega-content">
                    <div class="tab-pane active" id="intl-gcc" role="tabpanel">
                      <div class="pane-header"><h2 class="tab-title">GCC Regional Hubs &amp; E-Claims</h2></div>
                      <ul class="sub-menu-list two-columns">
                        <li><a href="/hospital-management-software-uae"><span>UAE Hospitals (DHPO / Shafafiya)</span></a></li>
                        <li><a href="/hospital-management-software-saudi-arabia"><span>Saudi Arabia (NPHIES / PDPL)</span></a></li>
                        <li><a href="/hospital-management-software-qatar"><span>Qatar Hospitals &amp; Polyclinics</span></a></li>
                        <li><a href="/hospital-management-software-oman"><span>Oman Health Facilities</span></a></li>
                        <li><a href="/nphies-compliant-hms-saudi-arabia"><span>NPHIES E-Claims Suite (KSA)</span></a></li>
                        <li><a href="/dhpo-shafafiya-hms-uae"><span>DHPO &amp; Shafafiya Hub (UAE)</span></a></li>
                        <li><a href="/jci-accredited-hospital-software-gcc"><span>JCI Accreditation Software</span></a></li>
                      </ul>
                    </div>
                    <div class="tab-pane" id="intl-ai" role="tabpanel">
                      <div class="pane-header"><h2 class="tab-title">AI Scribe &amp; Global Expansion</h2></div>
                      <ul class="sub-menu-list two-columns">
                        <li><a href="/ai-medical-scribe-gcc"><span>AI Medical Scribe (GCC)</span></a></li>
                        <li><a href="/ai-medical-scribe-usa"><span>Outpatient AI Scribe (USA HIPAA)</span></a></li>
                        <li><a href="/ai-medical-scribe-uk"><span>Outpatient AI Scribe (UK NHS/Private)</span></a></li>
                        <li><a href="/hospital-management-software-philippines"><span>Philippines Cloud HMS</span></a></li>
                        <li><a href="/hospital-management-software-indonesia"><span>Indonesia Cloud HMS</span></a></li>
                        <li><a href="/hospital-management-software-kenya"><span>Kenya Hospital Software</span></a></li>
                      </ul>
                    </div>
                    <div class="tab-pane" id="intl-modules" role="tabpanel">
                      <div class="pane-header"><h2 class="tab-title">${page.is_outpatient_wedge ? 'Outpatient AI Wedge Modules' : 'Connected Hospital Modules'}</h2></div>
                      <ul class="sub-menu-list two-columns">
                        ${
                          page.is_outpatient_wedge
                            ? `<li><a href="/ai-medical-scribe-usa"><span>Ambient AI Clinical Scribe (US)</span></a></li>
                        <li><a href="/ai-medical-scribe-uk"><span>Ambient AI Clinical Scribe (UK)</span></a></li>
                        <li><a href="/compare/medical365-vs-athenahealth-outpatient"><span>Compare vs athenahealth</span></a></li>
                        <li><a href="/compare/medical365-vs-tebra-kareo"><span>Compare vs Tebra (Kareo)</span></a></li>
                        <li><a href="#m365-intl-demo"><span>Autonomous Outpatient RCM</span></a></li>`
                            : `<li><a href="/emr-ehr-software"><span>EMR / EHR Clinical Records</span></a></li>
                        <li><a href="/virtual-opd"><span>OPD &amp; Digital Front Door</span></a></li>
                        <li><a href="/ipd-management-software"><span>IPD &amp; Ward Bed Matrix</span></a></li>
                        <li><a href="/icu-management-software"><span>ICU Critical Care EMR</span></a></li>
                        <li><a href="/diagnostic/lims-lab-software"><span>HL7/ASTM Laboratory LIMS</span></a></li>
                        <li><a href="/ris-pacs"><span>Radiology RIS &amp; Web DICOM</span></a></li>
                        <li><a href="/pharmacy"><span>Pharmacy FEFO &amp; Inventory</span></a></li>`
                        }
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li><a href="/nphies-compliant-hms-saudi-arabia" class="nav-item">NPHIES &amp; DHPO</a></li>
            <li><a href="/ai-medical-scribe-gcc" class="nav-item">AI Scribe</a></li>
            <li><a href="/compare" class="nav-item">Compare</a></li>
            <li><a href="#m365-intl-demo" class="nav-item">Book Demo</a></li>
          </ul>
        </div>
        <div class="mobile-cta-wrapper">
          <a href="https://signup.medical365.in/" class="btn-signup-header">Free Trial</a>
          <a href="#m365-intl-demo" class="btn-primary">Request Regional Demo</a>
        </div>
      </nav>

      <div class="header-cta">
        <a href="https://signup.medical365.in/" class="btn-signup-header">Free Trial</a>
        <a href="#m365-intl-demo" class="btn-primary">Book Demo</a>
      </div>
    </div>
  </header>`;
}

function buildIntlFooter(page) {
  const defaultBadges = page.is_outpatient_wedge
    ? ['✓ HIPAA / UK GDPR', '✓ SOC 2 Type II Ready', '✓ HL7 FHIR R4', '✓ Ambient AI Scribe']
    : ['✓ HL7 FHIR R4', '✓ ICD-10 & SNOMED CT', '✓ ISO 27001 Ready', '✓ TLS Encrypted'];
  const badges = (page.footer_badges || defaultBadges)
    .map((b) => `<span class="m365-intl-footer-badge">${b}</span>`)
    .join('\n          ');

  const blurb =
    page.footer_blurb ||
    'AI-native Cloud Hospital Management Software, Ambient Clinical Scribe, and Bidirectional Diagnostics built for GCC, SEA, Africa, UK, and US outpatient and inpatient care providers.';

  return `<footer id="m365-intl-footer" role="contentinfo">
    <div class="m365-intl-footer-grid">
      <div>
        <div style="font-weight:900; font-size:24px; color:#ffffff; letter-spacing:-0.4px; margin-bottom:12px;">MEDICAL365 <span style="color:#37B39C;">GLOBAL</span></div>
        <p style="font-size:0.9rem; line-height:1.6; color:#94a3b8; margin:0;">${blurb}</p>
        <div class="m365-intl-footer-badges">
          ${badges}
        </div>
      </div>

      <div>
        <h3 class="m365-intl-footer-title">GCC &amp; Compliance</h3>
        <ul class="m365-intl-footer-links">
          <li><a href="/hospital-management-software-uae">UAE Hospital Software</a></li>
          <li><a href="/hospital-management-software-saudi-arabia">Saudi Arabia Hospital HMS</a></li>
          <li><a href="/nphies-compliant-hms-saudi-arabia">NPHIES Compliance (KSA)</a></li>
          <li><a href="/dhpo-shafafiya-hms-uae">DHPO &amp; Shafafiya (UAE)</a></li>
          <li><a href="/jci-accredited-hospital-software-gcc">JCI Accreditation Readiness</a></li>
          <li><a href="/ai-medical-scribe-gcc">AI Medical Scribe (GCC)</a></li>
        </ul>
      </div>

      <div>
        <h3 class="m365-intl-footer-title">Global Regions</h3>
        <ul class="m365-intl-footer-links">
          <li><a href="/hospital-management-software-qatar">Qatar Hospital Software</a></li>
          <li><a href="/hospital-management-software-oman">Oman Hospital Software</a></li>
          <li><a href="/hospital-management-software-philippines">Philippines Cloud HMS</a></li>
          <li><a href="/hospital-management-software-indonesia">Indonesia Cloud HMS</a></li>
          <li><a href="/hospital-management-software-vietnam">Vietnam Cloud HMS</a></li>
          <li><a href="/hospital-management-software-kenya">Kenya Hospital Software</a></li>
          <li><a href="/hospital-management-software-nigeria">Nigeria Hospital Software</a></li>
          <li><a href="/ai-medical-scribe-usa">US Outpatient AI Scribe</a></li>
          <li><a href="/ai-medical-scribe-uk">UK Outpatient AI Scribe</a></li>
        </ul>
      </div>

      <div>
        <h3 class="m365-intl-footer-title">Platform &amp; Trust</h3>
        <ul class="m365-intl-footer-links">
          <li><a href="#m365-intl-demo">Schedule Regional Demo</a></li>
          <li><a href="/compare">Compare Global &amp; GCC Vendors</a></li>
          <li><a href="/compare/medical365-vs-intersystems-trakcare">Medical365 vs TrakCare</a></li>
          <li><a href="/compare/medical365-vs-oracle-health-cerner">Medical365 vs Oracle Health</a></li>
          <li><a href="/compare/medical365-vs-athenahealth-outpatient">Medical365 vs athenahealth</a></li>
          <li><a href="/privacy-policy">Privacy Policy</a></li>
          <li><a href="/terms-of-service">Terms of Service</a></li>
          <li><a href="/compliance-security">Security Architecture</a></li>
          <li><a href="mailto:support@medical365.in">support@medical365.in</a></li>
        </ul>
      </div>
    </div>
    <div class="m365-intl-footer-bottom">
      <span>© 2026 Medical365 by Chonexa Technologies. Multi-Region Clinical &amp; Revenue Cloud.</span>
      <span>Active Region: <strong>${escapeAttr(page.region_name)}</strong> (${escapeAttr(page.currency_code)})</span>
    </div>
  </footer>`;
}

const COUNTRY_HMS_HREFLANG = [
  { code: 'en-AE', href: 'https://www.medical365.in/hospital-management-software-uae' },
  { code: 'en-SA', href: 'https://www.medical365.in/hospital-management-software-saudi-arabia' },
  { code: 'en-QA', href: 'https://www.medical365.in/hospital-management-software-qatar' },
  { code: 'en-OM', href: 'https://www.medical365.in/hospital-management-software-oman' },
  { code: 'en-PH', href: 'https://www.medical365.in/hospital-management-software-philippines' },
  { code: 'en-ID', href: 'https://www.medical365.in/hospital-management-software-indonesia' },
  { code: 'en-VN', href: 'https://www.medical365.in/hospital-management-software-vietnam' },
  { code: 'en-KE', href: 'https://www.medical365.in/hospital-management-software-kenya' },
  { code: 'en-NG', href: 'https://www.medical365.in/hospital-management-software-nigeria' },
  { code: 'x-default', href: 'https://www.medical365.in/hospital-management-software-uae' },
];

const AI_SCRIBE_HREFLANG = [
  { code: 'en-US', href: 'https://www.medical365.in/ai-medical-scribe-usa' },
  { code: 'en-GB', href: 'https://www.medical365.in/ai-medical-scribe-uk' },
  { code: 'en', href: 'https://www.medical365.in/ai-medical-scribe-gcc' },
  { code: 'x-default', href: 'https://www.medical365.in/ai-medical-scribe-gcc' },
];

function resolveHreflangs(page) {
  const canonicalUrl = page.canonical_url;
  if (COUNTRY_HMS_HREFLANG.some((h) => h.href === canonicalUrl)) {
    return COUNTRY_HMS_HREFLANG;
  }
  if (AI_SCRIBE_HREFLANG.some((h) => h.href === canonicalUrl)) {
    return AI_SCRIBE_HREFLANG;
  }
  const regionCode =
    page.region_code === 'AE' ? 'en-AE' :
    page.region_code === 'SA' ? 'en-SA' :
    'en';
  const tags = [{ code: regionCode, href: canonicalUrl }];
  if (regionCode !== 'en') {
    tags.push({ code: 'en', href: canonicalUrl });
  }
  tags.push({ code: 'x-default', href: canonicalUrl });
  return tags;
}

function renderIntlPage(template, page) {
  const assetPrefix = page.asset_prefix || '';
  const canonicalUrl = page.canonical_url;

  const hreflangs = resolveHreflangs(page)
    .map((h) => `<link rel="alternate" hreflang="${h.code}" href="${h.href}">`)
    .join('\n  ');

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://www.medical365.in/#organization',
        name: 'Medical365',
        legalName: 'Chonexa Technologies',
        url: 'https://www.medical365.in/',
        logo: 'https://www.medical365.in/medical365logo1.png',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${canonicalUrl}#software`,
        name: page.software_name || page.title.split('|')[0].trim(),
        applicationCategory: 'MedicalApplication',
        operatingSystem: 'Web, Cloud, Windows, macOS, Linux, iOS, Android',
        url: canonicalUrl,
        description: page.meta_desc,
        areaServed: page.area_served || page.region_name,
        offers: {
          '@type': 'Offer',
          priceCurrency: page.currency_code || 'USD',
          availability: 'https://schema.org/InStock',
        },
        provider: { '@id': 'https://www.medical365.in/#organization' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: (page.faqs || []).map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const fig1Dims = IMG_DIMS[page.fig1.src] || [1376, 768];
  const fig2Dims = IMG_DIMS[page.fig2.src] || [1024, 1024];

  const heroPillsHtml = (page.hero_pills || []).map((x) => `<span class="m365-seo-pill">${x}</span>`).join('\n          ');
  const aeoPillsHtml = (page.aeo_pills || []).map((x) => `<span class="m365-seo-aeo-pill">${x}</span>`).join('\n          ');
  const wedgeBulletsHtml = (page.wedge_bullets || []).map((x) => `<li>${x}</li>`).join('\n          ');

  const stepsHtml = (page.workflow_steps || [])
    .map(
      (s) => `<div class="m365-seo-card" style="background:#f8fafc;">
            <div style="font-size:1.1rem; font-weight:800; color:#1A56DB; margin-bottom:10px;">${s.title}</div>
            <p class="m365-seo-card-text" style="margin:0;">${s.text}</p>
          </div>`
    )
    .join('\n          ');

  const capCardsHtml = (page.capabilities || [])
    .map((c) => {
      const imgPath = toRelImg(c.img);
      const dims = IMG_DIMS[imgPath] || [1376, 768];
      const bullets = (c.bullets || []).map((b) => `<li>${b}</li>`).join('\n              ');
      return `<div class="m365-seo-card">
            <img src="${assetPrefix}${imgPath}" alt="${escapeAttr(c.title)}" width="${dims[0]}" height="${dims[1]}" loading="lazy" style="width:100%; height:200px; object-fit:cover; border-radius:8px; margin-bottom:16px;">
            <h3 class="m365-seo-card-title">${c.title}</h3>
            <p class="m365-seo-card-text">${c.text}</p>
            <ul class="m365-seo-list">
              ${bullets}
            </ul>
          </div>`;
    })
    .join('\n          ');

  const tableRowsHtml = (page.table_rows || [])
    .map(
      (r) => `<tr>
                <td>${r[0]}</td>
                <td class="m365-seo-col-highlight">${r[1]}</td>
                <td>${r[2]}</td>
              </tr>`
    )
    .join('\n              ');

  const deepHtml = (page.deep_sections || [])
    .map((sec, idx) => {
      const bg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
      const cards = (sec.cards || [])
        .map(
          (card) => `<div class="m365-seo-card">
            <h3 class="m365-seo-card-title" style="font-size:1.1rem;">${card.title}</h3>
            <p class="m365-seo-card-text" style="margin:0;">${card.text}</p>
          </div>`
        )
        .join('\n          ');
      return `<section class="m365-seo-section" style="background:${bg}; padding:56px 0;">
      <div class="m365-seo-container">
        <div class="m365-seo-section-header">
          <h2 class="m365-seo-h2">${sec.h2}</h2>
          <p class="m365-seo-lead">${sec.lead}</p>
        </div>
        <div class="m365-seo-grid" style="grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));">
          ${cards}
        </div>
      </div>
    </section>`;
    })
    .join('\n    ');

  const faqHtml = (page.faqs || [])
    .map(
      (f) => `<details class="m365-seo-faq-item">
            <summary class="m365-seo-faq-q"><span>${f.q}</span></summary>
            <div class="m365-seo-faq-a">${f.a}</div>
          </details>`
    )
    .join('\n          ');

  const crossLinksHtml = (page.cross_links || [
    { label: 'UAE Hospital Software', url: '/hospital-management-software-uae' },
    { label: 'Saudi Arabia Hospital HMS', url: '/hospital-management-software-saudi-arabia' },
    { label: 'NPHIES Compliance (KSA)', url: '/nphies-compliant-hms-saudi-arabia' },
    { label: 'DHPO & Shafafiya (UAE)', url: '/dhpo-shafafiya-hms-uae' },
    { label: 'JCI Accreditation (GCC)', url: '/jci-accredited-hospital-software-gcc' },
    { label: 'AI Medical Scribe (GCC)', url: '/ai-medical-scribe-gcc' },
    { label: 'Qatar Hospital Software', url: '/hospital-management-software-qatar' },
    { label: 'Oman Hospital Software', url: '/hospital-management-software-oman' },
    { label: 'USA Outpatient AI Scribe', url: '/ai-medical-scribe-usa' },
    { label: 'UK Outpatient AI Scribe', url: '/ai-medical-scribe-uk' },
  ])
    .filter((l) => l.url !== `/${page.slug}`)
    .map((l) => `<a href="${l.url}" class="m365-seo-nav-link">${l.label} <span class="m365-intl-arrow">→</span></a>`)
    .join('\n          ');

  const intlCfg = {
    region: page.region_name,
    currency: page.currency_code || 'USD',
    waNumber: page.wa_number || '917791910007',
    waGreeting: page.wa_greeting || `Hello! Connect with our ${page.region_name} healthcare IT specialists on WhatsApp.`,
    waDefaultMsg: page.wa_default_msg || `Hello Medical365 ${page.region_name} Desk, I would like to book a live HMS & AI Scribe demo.`,
  };

  const replacements = {
    LANG: page.lang || 'en',
    DIR: page.dir || 'ltr',
    TITLE: page.title,
    META_DESC: escapeAttr(page.meta_desc),
    CANONICAL_URL: canonicalUrl,
    HREFLANG_LINKS: hreflangs,
    OG_LOCALE: page.og_locale || 'en_US',
    OG_IMAGE: page.fig1.src,
    ASSET_PREFIX: assetPrefix,
    SCHEMA_JSON: JSON.stringify(schemaGraph, null, 2),
    REGION_CODE: page.region_code,
    REGION_NAME: page.region_name,
    CURRENCY_CODE: page.currency_code || 'USD',
    COMPLIANCE_SHORT: page.compliance_short || 'HL7 FHIR / Regional Standards',
    INTL_HEADER_HTML: buildIntlHeader(page, assetPrefix),
    HERO_EYEBROW: page.hero_eyebrow,
    HERO_H1: page.hero_h1,
    HERO_H1_ESC: escapeAttr(page.hero_h1),
    HERO_H1_AR: escapeAttr(page.hero_h1_ar || page.hero_h1),
    HERO_LEAD: page.hero_lead,
    HERO_PILLS_HTML: heroPillsHtml,
    CTA_PRIMARY_EN: page.cta_primary_en || 'Book a Regional Live Demo',
    CTA_PRIMARY_AR: escapeAttr(page.cta_primary_ar || 'احجز عرضاً توضيحياً مباشراً'),
    AEO_BADGE: page.aeo_badge,
    AEO_Q: page.aeo_q,
    AEO_A: page.aeo_a,
    AEO_PILLS_HTML: aeoPillsHtml,
    FIG1_SRC: page.fig1.src,
    FIG1_ALT: escapeAttr(page.fig1.alt),
    FIG1_W: fig1Dims[0],
    FIG1_H: fig1Dims[1],
    FIG1_CAPTION: page.fig1.caption,
    WEDGE_KICKER: page.wedge_kicker,
    WEDGE_TITLE: page.wedge_title,
    WEDGE_TEXT: page.wedge_text,
    WEDGE_BULLETS_HTML: wedgeBulletsHtml,
    WORKFLOW_EYEBROW: page.workflow_eyebrow,
    WORKFLOW_H2: page.workflow_h2,
    WORKFLOW_LEAD: page.workflow_lead,
    WORKFLOW_STEPS_HTML: stepsHtml,
    CAP_EYEBROW: page.cap_eyebrow,
    CAP_H2: page.cap_h2,
    CAP_LEAD: page.cap_lead,
    CAP_CARDS_HTML: capCardsHtml,
    FIG2_SRC: page.fig2.src,
    FIG2_ALT: escapeAttr(page.fig2.alt),
    FIG2_W: fig2Dims[0],
    FIG2_H: fig2Dims[1],
    FIG2_CAPTION: page.fig2.caption,
    TABLE_EYEBROW: page.table_eyebrow,
    TABLE_H2: page.table_h2,
    TABLE_LEAD: page.table_lead,
    TABLE_COL_0: page.table_cols[0],
    TABLE_COL_1: page.table_cols[1],
    TABLE_COL_2: page.table_cols[2],
    TABLE_ROWS_HTML: tableRowsHtml,
    DEEP_SECTIONS_HTML: deepHtml,
    DEMO_EYEBROW: page.demo_eyebrow || `${page.region_name} Deployment Consultation`,
    DEMO_TITLE: page.demo_title || `See Medical365 Running Live for ${page.region_name}`,
    DEMO_SUBTITLE: page.demo_subtitle || 'Schedule a personalized walkthrough covering AI Clinical Scribe, multi-payer billing, HL7 FHIR interoperability, and cloud residency.',
    DEMO_STEP1_TITLE: page.demo_step1_title || 'Regional Architecture Scoping',
    DEMO_STEP1_TEXT: page.demo_step1_text || `Review ${page.compliance_short || 'HL7 FHIR'} claim workflows, local currency (${page.currency_code || 'USD'}), and data residency hosting options with our solution architects.`,
    DEMO_STEP2_TITLE: page.demo_step2_title || 'Live AI Clinical Scribe &amp; Multi-Dept Sandbox',
    DEMO_STEP2_TEXT: page.demo_step2_text || 'Test outpatient e-Rx, bilingual / RTL charting, HL7/ASTM lab analyzers, and digital front-door WhatsApp flows live.',
    DEMO_STEP3_TITLE: page.demo_step3_title || 'Transparent Pricing &amp; Migration Roadmap',
    DEMO_STEP3_TEXT: page.demo_step3_text || 'Receive a tailored rollout plan with clean patient database migration timelines.',
    ORG_LABEL: page.org_label || 'Hospital / Clinic Group Name *',
    FACILITY_OPTIONS: page.facility_options || '<option value="" disabled selected>Select facility type</option><option>Polyclinic / Medical Center</option><option>Multi-Specialty Hospital</option><option>Hospital Group / Chain</option><option>Diagnostic &amp; Imaging Center</option><option>Outpatient Clinic</option><option>Pharmacy Network</option>',
    SCALE_LABEL: page.scale_label || 'Scale (Beds / Clinicians)',
    SCALE_OPTIONS: page.scale_options || '<option value="" disabled selected>Select scale</option><option>1–10 Physicians</option><option>11–50 Beds</option><option>51–200 Beds</option><option>201–500 Beds</option><option>500+ Beds</option>',
    PLACEHOLDER_FIRST: page.placeholders?.first || 'Dr. Tariq',
    PLACEHOLDER_LAST: page.placeholders?.last || 'Al-Mansoor',
    PLACEHOLDER_PHONE: page.placeholders?.phone || '+971 50 123 4567',
    PLACEHOLDER_ORG: page.placeholders?.org || 'Al-Noor Medical Center',
    PLACEHOLDER_MSG: page.placeholders?.msg || 'e.g. Looking for AI Scribe EMR, e-claims integration, and multi-branch reporting...',
    FAQ_H2: page.faq_h2 || `${page.region_name} Hospital Software FAQ`,
    FAQ_LEAD: page.faq_lead || 'Direct answers on compliance, data residency, Arabic RTL workflows, pricing currency, and migration timelines.',
    FAQ_HTML: faqHtml,
    CROSS_LINKS_HTML: crossLinksHtml,
    INTL_FOOTER_HTML: buildIntlFooter(page),
    INTL_CONFIG_JSON: JSON.stringify(intlCfg),
  };

  let out = template;
  for (const [k, v] of Object.entries(replacements)) {
    out = out.split(`{{${k}}}`).join(String(v));
  }
  return out;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error('Missing template:', TEMPLATE_PATH);
    process.exit(1);
  }
  if (!fs.existsSync(DATA_PATH)) {
    console.error('Missing data file:', DATA_PATH);
    process.exit(1);
  }
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const pages = Array.isArray(data.pages) ? data.pages : [];

  if (checkOnly) {
    console.log(`intl_builder.js check OK: template=${path.basename(TEMPLATE_PATH)}, pages_queued=${pages.length}`);
    return;
  }

  for (const page of pages) {
    const outPath = path.join(ROOT, page.filename);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const html = renderIntlPage(template, page);
    fs.writeFileSync(outPath, html, 'utf8');
    console.log(`Generated ${page.filename}`);
  }
  console.log(`Total international pages built: ${pages.length}`);
}

module.exports = { renderIntlPage, buildIntlHeader, buildIntlFooter };

if (require.main === module) {
  main();
}
