/**
 * Medical365 International Pages Runtime (Isolated from global-scripts.js)
 * - Handles sticky header, mobile drawer, region/RTL toggle, regional WhatsApp launcher,
 *   and regionalized GA4 conversion events without India ABDM/INR/Jaipur defaults.
 */
(function () {
    if (window.__m365IntlInitialized) return;
    window.__m365IntlInitialized = true;

    document.documentElement.classList.add('js-ready');
    var cfg = window.M365_INTL_CONFIG || {
        region: 'Global',
        currency: 'USD',
        waNumber: '917791910007',
        waGreeting: 'Hello! Want to see Medical365 AI EMR & Cloud HMS in your region? Chat with our clinical deployment team.',
        waDefaultMsg: 'Hello Medical365 International Team, I would like to schedule a hospital/clinic software demo.'
    };

    document.addEventListener('DOMContentLoaded', function () {
        /* ── 1. Sticky Header Padding Sync ── */
        var header = document.getElementById('main-header');
        function syncPadding() {
            if (header) {
                document.body.style.paddingTop = header.offsetHeight + 'px';
            }
        }
        syncPadding();
        window.addEventListener('resize', syncPadding, { passive: true });
        window.addEventListener('scroll', function () {
            if (header) header.classList.toggle('scrolled', window.scrollY > 20);
        }, { passive: true });

        /* ── 2. Mobile Drawer & Mega-Menu Tabs ── */
        var toggleBtn = document.getElementById('mobile-toggle');
        var nav = document.getElementById('main-nav');
        var overlay = document.getElementById('mobile-overlay');
        var closeBtn = document.getElementById('close-menu');
        var solBtn = document.querySelector('.solutions-toggle');
        var megaMenu = document.getElementById('mega-menu-content');

        function setDrawer(open) {
            if (!nav) return;
            nav.classList.toggle('active', open);
            if (overlay) {
                overlay.classList.toggle('active', open);
                overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
            }
            document.body.style.overflow = open ? 'hidden' : '';
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        if (toggleBtn) toggleBtn.addEventListener('click', function (e) {
            e.preventDefault();
            setDrawer(!nav.classList.contains('active'));
        });
        if (closeBtn) closeBtn.addEventListener('click', function (e) {
            e.preventDefault();
            setDrawer(false);
        });
        if (overlay) overlay.addEventListener('click', function () { setDrawer(false); });
        if (solBtn && megaMenu) {
            solBtn.addEventListener('click', function (e) {
                if (window.innerWidth < 1200) {
                    e.preventDefault();
                    var active = megaMenu.classList.toggle('active-mobile');
                    solBtn.setAttribute('aria-expanded', active ? 'true' : 'false');
                }
            });
        }

        var tabBtns = document.querySelectorAll('.tab-btn');
        var tabPanes = document.querySelectorAll('.tab-pane');
        tabBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var tid = btn.getAttribute('data-target');
                tabBtns.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
                tabPanes.forEach(function (p) { p.classList.remove('active'); });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                var pane = document.getElementById(tid);
                if (pane) pane.classList.add('active');
            });
        });

        /* ── 3. RTL / Arabic Layout Preview Toggle (GCC & International) ── */
        var rtlBtn = document.querySelector('[data-rtl-toggle]');
        function applyRtlState(isRtl) {
            document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
            document.documentElement.setAttribute('lang', isRtl ? 'ar' : 'en');
            document.querySelectorAll('[data-en][data-ar]').forEach(function (el) {
                el.textContent = isRtl ? el.getAttribute('data-ar') : el.getAttribute('data-en');
            });
            if (rtlBtn) {
                rtlBtn.setAttribute('aria-pressed', isRtl ? 'true' : 'false');
                rtlBtn.textContent = isRtl ? 'Switch to English (LTR)' : 'العربية (RTL View)';
            }
            try { sessionStorage.setItem('m365_intl_dir', isRtl ? 'rtl' : 'ltr'); } catch (_) {}
            syncPadding();
        }

        if (rtlBtn) {
            rtlBtn.addEventListener('click', function () {
                var cur = document.documentElement.getAttribute('dir') === 'rtl';
                applyRtlState(!cur);
            });
            try {
                if (sessionStorage.getItem('m365_intl_dir') === 'rtl' && rtlBtn.getAttribute('data-rtl-supported') === 'true') {
                    applyRtlState(true);
                }
            } catch (_) {}
        }

        /* ── 4. Floating International WhatsApp Launcher (Zero India ABDM Copy) ── */
        var waBtn = document.getElementById('m365-intl-wa-btn');
        var waPanel = document.getElementById('m365-intl-wa-panel');
        var waClose = document.getElementById('m365-intl-wa-close');
        var waForm = document.getElementById('m365-intl-wa-form');
        var waGreetingEl = document.getElementById('m365-intl-wa-greeting');

        if (waGreetingEl && cfg.waGreeting) {
            waGreetingEl.textContent = cfg.waGreeting;
        }
        if (waBtn && waPanel) {
            waBtn.addEventListener('click', function () {
                waPanel.classList.toggle('open');
            });
        }
        if (waClose && waPanel) {
            waClose.addEventListener('click', function () {
                waPanel.classList.remove('open');
            });
        }
        if (waForm) {
            waForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var nameVal = (document.getElementById('m365-intl-wa-name') || {}).value || '';
                var orgVal = (document.getElementById('m365-intl-wa-org') || {}).value || '';
                var msg = (cfg.waDefaultMsg || 'Hello Medical365 Team') +
                    (nameVal ? ' Name: ' + nameVal.trim() + '.' : '') +
                    (orgVal ? ' Facility: ' + orgVal.trim() + '.' : '') +
                    ' Region: ' + (cfg.region || 'Global') + '.';
                var url = 'https://wa.me/' + encodeURIComponent(cfg.waNumber || '917791910007') + '?text=' + encodeURIComponent(msg);
                window.open(url, '_blank', 'noopener');
            });
        }

        /* ── 5. Regionalized Demo Conversion Telemetry (No hardcoded INR) ── */
        var demoForm = document.getElementById('demo-form');
        if (demoForm) {
            demoForm.addEventListener('submit', function () {
                if (typeof gtag === 'function') {
                    var orgInput = demoForm.querySelector('[name="organization_name"]');
                    gtag('event', 'book_demo_submit', {
                        event_category: 'International Lead Generation',
                        event_label: (orgInput && orgInput.value) ? orgInput.value : (cfg.region || 'Global'),
                        region: cfg.region || 'Global',
                        currency: cfg.currency || 'USD'
                    });
                    gtag('event', 'generate_lead', {
                        currency: cfg.currency || 'USD',
                        region: cfg.region || 'Global'
                    });
                }
            });
        }
    });
})();
