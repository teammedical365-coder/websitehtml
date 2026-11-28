# Technical SEO, Crawlability & Trust Signal Audit: Medical365

**Audit Date**: November 28, 2026  
**Auditor**: Principal Technical SEO Architect  
**Audited Scope**: Apache Configuration (`.htaccess`), `robots.txt`, XML Sitemaps, Internal Links, Image Alt Text, and Google Spam/Trust Policies  
**Target Environment**: Pure Static HTML5 / Production Server  

---

## 1. Executive Summary: Technical Infrastructure Health

A comprehensive automated and manual inspection of Medical365's technical foundation was completed. The underlying static architecture provides exceptional baseline speed (sub-100ms TTFB on static hosts), clean `.htaccess` URL rewriting, and robust bot directives. However, **critical technical gaps and policy compliance risks** were discovered:

* **Google Review Snippet Policy Violation**: **2,019 HTML pages** currently embed self-serving `aggregateRating` schema markup in JSON-LD. Under Google's September 2019 review snippet guidelines, self-serving review markup for `SoftwareApplication` or `Organization` is strictly disallowed and exposes the site to rich-result penalties.
* **Sitemap Synchronization Gap**: `sitemap.xml` lists **1,915 clean URLs**, leaving **130 HTML pages** published on disk completely unindexed in the sitemap.
* **Broken Internal Links in 88 Files**: Discovered 9 recurring broken link targets across 88 pages, including unrendered template variables (`{{location_slug}}`) and non-existent module URLs (`/ipd-management`, `/opd-management`).
* **Image Accessibility (Zero Errors)**: 100% of `<img>` tags across all 2,045 pages have valid `alt` attributes.

---

## 2. Server Configuration & URL Routing Audit

### A. `.htaccess` Architecture Analysis
The `.htaccess` configuration file located at the website root was analyzed line-by-line:

1. **Canonical Host & Protocol Enforcement (PASS)**:
   - Lines 3-8 enforce 301 redirects from non-www (`http://medical365.in` and `https://medical365.in`) to `https://www.medical365.in/`.
   - Lines 10-13 cleanly redirect `/index`, `/index.html`, and `/index.php` to the root domain (`https://www.medical365.in/`).
2. **Extensionless Clean URL Rewriting (PASS - CRITICAL FOR SEO)**:
   - Lines 20-23 detect any inbound requests containing `.html` and issue a permanent 301 redirect to the clean URL (`/page.html` -> `/page`).
   - Lines 25-28 internally rewrite clean requests back to `.html` on the server filesystem if the file exists without modifying the browser URL.
   - **Architectural Requirement**: All new Phase 2 State and City pages must use clean extensionless internal links and canonical tags to prevent 301 redirect loops.
3. **Browser Caching & Compression (PASS)**:
   - `mod_expires` caches images, fonts, CSS, and JS for 1 year, ensuring maximum Core Web Vitals performance.
   - `mod_deflate` applies GZIP compression across text, HTML, CSS, JS, and XML.
4. **Security Headers (PASS)**:
   - Includes `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 1; mode=block`, and `X-Frame-Options: SAMEORIGIN`.

### B. `robots.txt` Audit
The current `robots.txt` file (v4.1) is well-configured with granular crawler directives:

* **Bot Access Rules**: Explicitly allows Googlebot, Bingbot, Yandex, Applebot, and AI crawlers (GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot) across public assets.
* **Disallowed Sensitive Paths**: Properly blocks `/medical365-analytics`, `/admin/`, `/superadmin`, `/leads`, and temporary templates (`/templates.html`, `/seo_template.html`).
* **Sitemap Declaration**: Properly points to `Sitemap: https://www.medical365.in/sitemap.xml`.
* **Recommendation**: Ensure that when Pan-India State and City pages are deployed in Phase 2, none of their parent paths accidentally conflict with disallowed prefixes.

---

## 3. XML Sitemap In-Depth Audit

A comparative cross-check between `sitemap.xml` and the disk repository revealed:

| Metric | Metric Value | Evaluation / Impact |
| :--- | :---: | :--- |
| **Total URLs in `sitemap.xml`** | 1,915 URLs | Standard single sitemap index |
| **URLs with `.html` Extension** | 0 URLs (0%) | **PASS**: 100% compliant with clean URL rewriting rules |
| **URLs with Clean Slugs** | 1,914 URLs | **PASS**: Perfectly aligned with `.htaccess` 301 rules |
| **Root Index URL** | 1 URL (`/`) | **PASS**: Points to canonical root |
| **Sitemap URLs Missing from Disk** | 0 URLs (0%) | **PASS**: Zero 404 dead links in sitemap |
| **Published HTML Files NOT in Sitemap** | **130 Files** | **ATTENTION**: 130 files are orphan from sitemap index |

### Sample Unindexed HTML Files (Missing from `sitemap.xml`):
1. `terms-of-service.html` (Corporate Trust URL)
2. `free-webpage.html` (Blocked in robots.txt)
3. `fhir-hl7-compliant-software-c-scheme-jaipur.html`
4. `fhir-hl7-compliant-software-tonk-road-jaipur.html`
5. `healthcare-crm-bapu-nagar.html`
6. `healthcare-crm-c-scheme-jaipur.html`
7. `healthcare-crm-jhotwara.html`
8. `healthcare-crm-malviya-nagar-jaipur.html`
9. `healthcare-crm-raja-park-jaipur.html`
10. `healthcare-crm-tonk-road.html`

*Observation: Many of the missing 130 files are legacy neighborhood variations. In Phase 2, sitemap updates must strictly whitelist only high-authority canonical State, City, and Module pages.*

---

## 4. Internal Broken Link Audit (88 Files Affected)

Scanning internal `<a href>` anchors across all 2,045 HTML files revealed **88 files** referencing non-existent URLs or unparsed template variables:

### Complete Breakdown of the 9 Broken Link Targets:
| # | Broken Link Target Found in HTML | Occurrences | Root Cause | Safe Resolution |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `https://www.medical365.in/demo?location={{location_slug}}` | 55 files | Unrendered template variable | Hardcode to `/book-demo` or canonical city demo |
| 2 | `/opd-management` | 12 files | Shorthand link missing `-software` | Update to canonical `/opd-management-software` |
| 3 | `/ipd-management` | 12 files | Shorthand link missing `-software` | Update to canonical `/ipd-management-software` |
| 4 | `/pharmacy-management` | 12 files | Shorthand link missing `-software` | Update to canonical `/pharmacy-management-software` |
| 5 | `/laboratory-management` | 12 files | Shorthand link | Update to `/lims-software` or `/diagnostic/lims-lab-software` |
| 6 | `/radiology-management` | 12 files | Shorthand link missing `-software` | Update to canonical `/radiology-management-software` |
| 7 | `/healthcare-crm-software-udaipur` | 1 file | Missing destination file | Link to `/hospital-management-software-udaipur` |
| 8 | `healthcare-crm-software-udaipur` (relative) | 1 file | Relative link without slash | Fix path syntax |
| 9 | `https://www.medical365.in/demo?location=rajasthan` | 1 file | Non-canonical parameter link | Update to `/book-demo` |

---

## 5. Trust Signals & Search Policy Compliance Audit

### A. The `aggregateRating` Schema Violation (Critical Policy Risk)
* **Current Status**: **2,019 files** still contain `aggregateRating` markup inside their `<script type="application/ld+json">` block.
* **Google Guideline**: *'Review snippets must not be provided by the business itself about itself (self-serving reviews).'*
* **Risk Level**: **HIGH**. Google's automated review spam algorithms can issue a manual action or remove all rich results across the entire domain.
* **Audit Finding**: In the previous task, `aggregateRating` was successfully removed from `index.html`. However, the remaining 2,019 location and feature templates continue to output self-serving review ratings.
* **Mandatory Phase 2 Fix**: Cleanly remove `aggregateRating` blocks across all schema templates while strictly preserving `Organization`, `SoftwareApplication`, `LocalBusiness`, `BreadcrumbList`, and `FAQPage` entities.

### B. Unverified Statistical & Rating Claims in On-Page Copy
* **Current Status**: **68 files** contain unverified rating claims in hero or footer banners (e.g. *'Rated 4.9/5 by 250+ doctors'*).
* **Risk Assessment**: Google's Search Quality Rater Guidelines (E-E-A-T) penalize unverified commercial superlatives in healthcare and enterprise B2B queries unless backed by verifiable third-party accreditation.
* **Competitor Contrast**: Easy Solution relies heavily on generic text claims. Medical365 can decisively beat them by presenting **verifiable clinical facts**:
  1. **Government ABDM Milestone Certification** (M1: Ayushman Bharat Health Account creation; M2: Health Facility Registry & Health Professional Registry; M3: Health Information Exchange & Consent Manager).
  2. **DPDP Act 2023 Compliance**: End-to-end patient consent logs and role-based staff access.
  3. **NABH Digital Readiness**: Standardized drug formulary, digital nursing charts, and electronic IPD discharge summaries.