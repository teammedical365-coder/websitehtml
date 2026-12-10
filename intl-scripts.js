/**
 * Medical365 International Pages Runtime (Isolated from global-scripts.js)
 * - Exact homepage header parity (sticky header, mobile drawer, 10-tab mega-menu & accordion)
 * - Top-bar Language Changer Dropdown (EN, AR/RTL, ID, VI, TL, FR, ES) + Google Translate bridge
 * - localStorage persistence across navigation + isolated regional WhatsApp & GA4 conversion hooks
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

    var INTL_LANGS = {
        en: { label: 'English (EN)', dir: 'ltr' },
        hi: { label: 'हिन्दी (HI)', dir: 'ltr' },
        ar: { label: 'العربية (AR)', dir: 'rtl' },
        id: { label: 'Indonesia (ID)', dir: 'ltr' },
        vi: { label: 'Tiếng Việt (VI)', dir: 'ltr' },
        tl: { label: 'Filipino (TL)', dir: 'ltr' },
        fr: { label: 'Français (FR)', dir: 'ltr' },
        es: { label: 'Español (ES)', dir: 'ltr' }
    };

    var gtScriptInjected = false;
    var pendingGtLang = null;

    function resetBannerOffset() {
        if (document.body && document.body.style && document.body.style.top && document.body.style.top !== '0px') {
            document.body.style.top = '0px';
        }
        var bannerFrames = document.querySelectorAll('iframe.goog-te-banner-frame, .goog-te-banner-frame, .VIpgJd-ZVi9od-ORHb-OEVmcd');
        bannerFrames.forEach(function (el) {
            el.style.display = 'none';
            el.style.visibility = 'hidden';
        });
    }

    function setTranslateCookie(lang) {
        try {
            var host = window.location.hostname;
            if (!lang || lang === 'en') {
                document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
                if (host) {
                    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + host;
                    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.' + host.replace(/^www\./, '');
                }
            } else {
                var val = '/en/' + lang;
                document.cookie = 'googtrans=' + val + '; path=/; SameSite=Lax';
                if (host) {
                    document.cookie = 'googtrans=' + val + '; path=/; domain=' + host + '; SameSite=Lax';
                }
            }
        } catch (_) {}
    }

    function dispatchComboLanguage(lang) {
        var combo = document.querySelector('.goog-te-combo');
        if (!combo) return false;
        var targetVal = (!lang || lang === 'en') ? '' : lang;
        if (lang === 'en') {
            var hasEn = Array.prototype.some.call(combo.options, function (o) { return o.value === 'en'; });
            if (hasEn) targetVal = 'en';
        }
        if (combo.value !== targetVal) {
            combo.value = targetVal;
            combo.dispatchEvent(new Event('change', { bubbles: true }));
        }
        window.setTimeout(resetBannerOffset, 150);
        window.setTimeout(resetBannerOffset, 600);
        return true;
    }

    function ensureGoogleTranslate(lang) {
        setTranslateCookie(lang);
        if (dispatchComboLanguage(lang)) return;
        pendingGtLang = lang;
        if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
            return;
        }
        if (gtScriptInjected) return;
        gtScriptInjected = true;
        window.m365GoogleTranslateInit = function () {
            if (!window.google || !window.google.translate || !window.google.translate.TranslateElement) return;
            new window.google.translate.TranslateElement({
                pageLanguage: 'en',
                includedLanguages: 'en,hi,ar,id,vi,tl,fr,es',
                autoDisplay: false
            }, 'google_translate_element');
            var attempts = 0;
            var timer = window.setInterval(function () {
                attempts++;
                if (dispatchComboLanguage(pendingGtLang || 'en') || attempts > 20) {
                    window.clearInterval(timer);
                }
            }, 150);
        };
        var s = document.createElement('script');
        s.src = 'https://translate.googleapis.com/translate_a/element.js?cb=m365GoogleTranslateInit';
        s.async = true;
        document.head.appendChild(s);
    }

    document.addEventListener('DOMContentLoaded', function () {
        /* ── 1. Sticky Header & Dynamic Body Padding Sync ── */
        var header = document.getElementById('main-header');
        var ticking = false;
        function syncPadding() {
            if (header) {
                document.body.style.paddingTop = header.offsetHeight + 'px';
            }
        }
        syncPadding();
        window.addEventListener('scroll', function () {
            if (!ticking) {
                window.requestAnimationFrame(function () {
                    if (header) header.classList.toggle('scrolled', window.scrollY > 20);
                    syncPadding();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
        window.addEventListener('resize', syncPadding, { passive: true });

        /* ── 2. Exact Homepage Mega-Menu Tabs + Mobile Drawer ── */
        var tabBtns = document.querySelectorAll('.tab-btn');
        var tabPanes = document.querySelectorAll('.tab-pane');

        tabBtns.forEach(function (btn) {
            var tid = btn.getAttribute('data-target');
            var orig = document.getElementById(tid);
            if (orig && !document.getElementById('mobile-' + tid)) {
                var cl = document.createElement('div');
                cl.className = 'mobile-accordion-pane';
                cl.id = 'mobile-' + tid;
                cl.innerHTML = orig.innerHTML;
                btn.insertAdjacentElement('afterend', cl);
            }
            if (window.innerWidth < 1200) btn.classList.remove('active');
        });

        function slideUp(target, duration) {
            if (duration === undefined) duration = 300;
            target.style.transitionProperty = 'height, margin, padding';
            target.style.transitionDuration = duration + 'ms';
            target.style.boxSizing = 'border-box';
            target.style.height = target.offsetHeight + 'px';
            target.offsetHeight;
            target.style.overflow = 'hidden';
            target.style.height = 0;
            target.style.paddingTop = 0;
            target.style.paddingBottom = 0;
            target.style.marginTop = 0;
            target.style.marginBottom = 0;
            window.setTimeout(function () {
                target.style.display = 'none';
                target.style.removeProperty('height');
                target.style.removeProperty('padding-top');
                target.style.removeProperty('padding-bottom');
                target.style.removeProperty('margin-top');
                target.style.removeProperty('margin-bottom');
                target.style.removeProperty('overflow');
                target.style.removeProperty('transition-duration');
                target.style.removeProperty('transition-property');
                target.classList.remove('active');
            }, duration);
        }

        function slideDown(target, duration) {
            if (duration === undefined) duration = 300;
            target.style.removeProperty('display');
            var display = window.getComputedStyle(target).display;
            if (display === 'none') display = 'block';
            target.style.display = display;
            var height = target.offsetHeight;
            target.style.overflow = 'hidden';
            target.style.height = 0;
            target.style.paddingTop = 0;
            target.style.paddingBottom = 0;
            target.style.marginTop = 0;
            target.style.marginBottom = 0;
            target.offsetHeight;
            target.style.boxSizing = 'border-box';
            target.style.transitionProperty = 'height, margin, padding';
            target.style.transitionDuration = duration + 'ms';
            target.style.height = height + 'px';
            target.style.removeProperty('padding-top');
            target.style.removeProperty('padding-bottom');
            target.style.removeProperty('margin-top');
            target.style.removeProperty('margin-bottom');
            window.setTimeout(function () {
                target.style.removeProperty('height');
                target.style.removeProperty('overflow');
                target.style.removeProperty('transition-duration');
                target.style.removeProperty('transition-property');
                target.classList.add('active');
            }, duration);
        }

        function switchTab(btn) {
            var mob = window.innerWidth < 1200;
            var tid = btn.getAttribute('data-target');
            if (mob) {
                var pane = document.getElementById('mobile-' + tid);
                var wasActive = btn.classList.contains('active');
                tabBtns.forEach(function (b) {
                    if (b !== btn && b.classList.contains('active')) {
                        b.classList.remove('active');
                        b.setAttribute('aria-selected', 'false');
                        var otherPane = document.getElementById('mobile-' + b.getAttribute('data-target'));
                        if (otherPane && otherPane.style.display !== 'none') slideUp(otherPane, 300);
                    }
                });
                if (wasActive) {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-selected', 'false');
                    if (pane) slideUp(pane, 300);
                } else {
                    btn.classList.add('active');
                    btn.setAttribute('aria-selected', 'true');
                    if (pane) slideDown(pane, 300);
                }
            } else {
                tabBtns.forEach(function (b) {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                tabPanes.forEach(function (p) { p.classList.remove('active'); });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                var dp = document.getElementById(tid);
                if (dp) dp.classList.add('active');
            }
        }

        tabBtns.forEach(function (btn) {
            btn.addEventListener('mouseenter', function () {
                if (window.innerWidth >= 1200) switchTab(btn);
            });
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                if (window.innerWidth < 1200) e.stopPropagation();
                switchTab(btn);
            });
        });

        var toggleBtn = document.getElementById('mobile-toggle');
        var nav = document.getElementById('main-nav');
        var overlay = document.getElementById('mobile-overlay');
        var closeBtn = document.getElementById('close-menu');
        var solBtn = document.querySelector('.solutions-toggle');
        var megaMenu = document.getElementById('mega-menu-content');
        var prevFocus = null;

        function openMenu() {
            if (!nav) return;
            prevFocus = document.activeElement;
            nav.classList.add('active');
            if (overlay) {
                overlay.classList.add('active');
                overlay.setAttribute('aria-hidden', 'false');
            }
            document.body.classList.add('menu-open');
            document.body.style.overflow = 'hidden';
            document.body.style.touchAction = 'none';
            if (toggleBtn) {
                toggleBtn.setAttribute('aria-expanded', 'true');
                toggleBtn.setAttribute('aria-label', 'Close navigation menu');
            }
        }

        function closeMenu(returnFocus) {
            if (!nav) return;
            nav.classList.remove('active');
            if (overlay) {
                overlay.classList.remove('active');
                overlay.setAttribute('aria-hidden', 'true');
            }
            document.body.classList.remove('menu-open');
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
            if (toggleBtn) {
                toggleBtn.setAttribute('aria-expanded', 'false');
                toggleBtn.setAttribute('aria-label', 'Open navigation menu');
            }
            if (megaMenu) megaMenu.classList.remove('active-mobile');
            if (solBtn) solBtn.setAttribute('aria-expanded', 'false');
            tabBtns.forEach(function (b) {
                if (b.classList.contains('active')) {
                    b.classList.remove('active');
                    var tid = b.getAttribute('data-target');
                    var pane = document.getElementById('mobile-' + tid);
                    if (pane) slideUp(pane, 10);
                }
            });
            if (returnFocus !== false && prevFocus && typeof prevFocus.focus === 'function') {
                prevFocus.focus();
            }
        }

        if (toggleBtn) {
            toggleBtn.addEventListener('click', function (e) {
                if (e && e.preventDefault) e.preventDefault();
                if (nav && nav.classList.contains('active')) closeMenu();
                else openMenu();
            });
        }
        if (closeBtn) {
            closeBtn.addEventListener('click', function (e) {
                if (e && e.preventDefault) e.preventDefault();
                closeMenu();
            });
        }
        if (overlay) {
            overlay.addEventListener('click', function (e) { e.preventDefault(); closeMenu(); });
            overlay.addEventListener('touchend', function (e) { e.preventDefault(); closeMenu(); });
            overlay.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
        }
        if (nav) {
            nav.addEventListener('keydown', function (e) {
                if (e.key !== 'Tab') return;
                var focusable = Array.prototype.slice.call(
                    nav.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')
                ).filter(function (el) { return el.offsetParent !== null; });
                if (!focusable.length) return;
                var first = focusable[0], last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault(); last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault(); first.focus();
                }
            });
            nav.addEventListener('click', function (e) {
                var a = e.target.closest('a[href]');
                if (!a) return;
                var href = a.getAttribute('href');
                if (!href || href === '#' || href.indexOf('javascript:') === 0) {
                    e.preventDefault();
                    return;
                }
                if (href.charAt(0) === '#') {
                    closeMenu();
                } else {
                    window.setTimeout(function () { closeMenu(false); }, 120);
                }
            });
            var mobileLogo = nav.querySelector('.logo-mobile-wrapper');
            if (mobileLogo && !mobileLogo.closest('a')) {
                mobileLogo.style.cursor = 'pointer';
                mobileLogo.addEventListener('click', function () { window.location.href = '/'; });
            }
        }
        if (solBtn && megaMenu) {
            solBtn.addEventListener('click', function (e) {
                if (window.innerWidth >= 1200) return;
                e.preventDefault();
                e.stopPropagation();
                var isOpen = megaMenu.classList.toggle('active-mobile');
                solBtn.setAttribute('aria-expanded', String(isOpen));
            });
        }
        window.addEventListener('resize', function () {
            if (window.innerWidth >= 1200) {
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
                document.body.style.touchAction = '';
                if (nav) nav.classList.remove('active');
                if (overlay) { overlay.classList.remove('active'); overlay.setAttribute('aria-hidden', 'true'); }
                if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
                if (megaMenu) megaMenu.classList.remove('active-mobile');
                if (solBtn) solBtn.setAttribute('aria-expanded', 'false');
                tabBtns.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
                document.querySelectorAll('.mobile-accordion-pane').forEach(function (p) {
                    p.classList.remove('active');
                    p.style.display = '';
                });
            }
        }, { passive: true });

        /* ── 3. Language Changer Dropdown (EN, AR/RTL, ID, VI, TL, FR, ES) ── */
        var langWrap = document.getElementById('m365-intl-lang-dropdown');
        var langBtn = document.getElementById('m365-intl-lang-btn');
        var langMenu = document.getElementById('m365-intl-lang-menu');
        var langCurrent = document.getElementById('m365-intl-lang-current');
        var langOpts = document.querySelectorAll('.m365-intl-lang-opt');

        function setDropdownOpen(isOpen) {
            if (!langBtn || !langMenu) return;
            langBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (isOpen) langMenu.removeAttribute('hidden');
            else langMenu.setAttribute('hidden', '');
        }

        function applyLanguage(lang, triggerTranslate) {
            var code = INTL_LANGS[lang] ? lang : 'en';
            var meta = INTL_LANGS[code];
            var isRtl = meta.dir === 'rtl';

            document.documentElement.setAttribute('dir', meta.dir);
            document.documentElement.setAttribute('lang', code);

            document.querySelectorAll('[data-en][data-ar]').forEach(function (el) {
                el.textContent = (code === 'ar') ? el.getAttribute('data-ar') : el.getAttribute('data-en');
            });

            if (langCurrent) {
                langCurrent.textContent = meta.label;
            }
            langOpts.forEach(function (opt) {
                var active = opt.getAttribute('data-lang') === code;
                opt.classList.toggle('active', active);
                var li = opt.closest('li');
                if (li) li.setAttribute('aria-selected', active ? 'true' : 'false');
            });

            try { localStorage.setItem('m365_intl_lang', code); } catch (_) {}

            if (triggerTranslate || code !== 'en') {
                ensureGoogleTranslate(code);
            } else {
                setTranslateCookie('en');
            }
            resetBannerOffset();
            syncPadding();
        }

        if (langBtn && langMenu) {
            langBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                var open = langBtn.getAttribute('aria-expanded') === 'true';
                setDropdownOpen(!open);
            });

            langOpts.forEach(function (opt) {
                opt.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    var selected = opt.getAttribute('data-lang') || 'en';
                    setDropdownOpen(false);
                    applyLanguage(selected, true);
                });
            });

            document.addEventListener('click', function (e) {
                if (langWrap && !langWrap.contains(e.target)) {
                    setDropdownOpen(false);
                }
            });
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                setDropdownOpen(false);
                if (nav && nav.classList.contains('active')) closeMenu();
            }
        });

        /* Restore persisted language from localStorage cleanly */
        try {
            var savedLang = localStorage.getItem('m365_intl_lang');
            if (savedLang && INTL_LANGS[savedLang] && savedLang !== 'en') {
                applyLanguage(savedLang, true);
            } else {
                applyLanguage('en', false);
            }
        } catch (_) {
            applyLanguage('en', false);
        }

        /* Keep Google Translate injected inline top offset suppressed */
        if (window.MutationObserver && document.body) {
            new MutationObserver(resetBannerOffset).observe(document.body, {
                attributes: true,
                attributeFilter: ['style']
            });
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

        /* ── 5. Regionalized Demo Conversion Telemetry ── */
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
