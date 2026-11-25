/*
 * /header/plank_list.js — comportamenti delle pagine con la colonna dei filtri e le misure di plank/invoices-v2
 * (stile in /header/plank_list.css). Da usare SEMPRE nelle pagine elenco dei moduli (Linee Guida, sezione 6).
 *
 *   pkList.init({ key: 'xx' })     xx = prefisso del modulo: le scelte restano nel browser come xx.side / xx.sidew
 *   pkList.refit()                 rifa' le misure dell'ultima pagina avviata (es. lo script del modulo ha messo dopo
 *                                  init le classi .pk-fixbar / .pk-fixtabs, o cambiato la testata); dal 2026-11-22
 *
 * Fa (come iv.js delle fatture):
 *  - tutto nello schermo sopra i 767px: scorre solo .pk-listpage sotto la navbar (html.pk-scroll), gli elementi del
 *    footer dopo il modulo vanno in fondo allo scorrimento (.pk-tail), spazio per i bottoni fissi del footer;
 *  - colonna dei filtri: contenuto fermo in vista se ci sta (pk-stick), "x" la nasconde e .pk-sidebtn la riapre
 *    (html.pk-noside; il fuoco va al «Filtri» chiudendo, al primo campo o al titolo riaprendo), maniglia .pk-sidegrip per la larghezza (220-560px, mai oltre il 45%; frecce a passi di 16px,
 *    doppio clic o Home = 272px), da telefono [data-pk-fmob] apre e chiude i campi (.pk-fopen);
 *  - intestazione ferma delle liste table.pk-sticky con l'ombra quando e' davvero ferma (is-stuck);
 *  - barra degli strumenti fissa in alto (dal 2026-11-22, Linee Guida sezione 6): .pk-fixbar (barra delle azioni + riga
 *    della selezione) e .pk-fixtabs (linguette e stati), cime, scroll-padding, striscia bianca in cima e ombra (fitBar);
 *  - zoom del modulo (--pk-z): le misure dello schermo scritte negli stili si dividono per zf().
 * Lo stato che serve prima del disegno (pk-js, pk-noside, --pk-sidew) lo mette plank_list_head() nel <head>.
 */
(function () {
    'use strict';

    function init(opts) {
        opts = opts || {};
        var key = String(opts.key || 'pk');
        var root = document.documentElement;
        var app = opts.app || document.querySelector('.pk-wrap.pk-listpage') || document.querySelector('.pk-wrap.pk-dense');
        if (!app) { return null; }
        root.classList.add('pk-js');
        var $ = function (s) { return app.querySelector(s); };
        var $$ = function (s) { return Array.prototype.slice.call(app.querySelectorAll(s)); };
        function store(k, v) {
            try { if (v === '') { localStorage.removeItem(k); } else { localStorage.setItem(k, v); } } catch (e) { /* niente */ }
        }
        var isList = app.classList.contains('pk-listpage');

        /* --- zoom del modulo: getBoundingClientRect e innerHeight sono in px dello schermo ---------------- */
        function zf() {
            var z = parseFloat(getComputedStyle(app).getPropertyValue('--pk-z'));
            return z > 0 ? z : 1;
        }

        /* --- tutto nello schermo (come plank/invoices-v2 e plank/repository-v2) --------------------------- */
        var tail = document.createElement('div');
        tail.className = 'pk-tail';
        var fitTimer = 0;
        function adopt() {
            // gli elementi del footer dopo il modulo vanno in fondo allo scorrimento
            for (var e = app.nextElementSibling, nx; e; e = nx) {
                nx = e.nextElementSibling;
                if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.tagName === 'LINK') { continue; }
                var cs = getComputedStyle(e);
                if (cs.display !== 'none' && cs.position !== 'fixed' && cs.position !== 'absolute' && e.getBoundingClientRect().height > 0) {
                    tail.appendChild(e);
                }
            }
            if (tail.firstChild && tail.parentNode !== app) { app.appendChild(tail); }
        }
        function scrolling() { return root.classList.contains('pk-scroll'); }
        // fino a 767px (la soglia del menu a scomparsa della navbar) la pagina scorre per intero, come le legacy
        function wantScroll() { return isList && window.innerWidth > 767; }
        function fit() {
            fitTimer = 0;
            if (wantScroll() !== scrolling()) {
                root.classList.toggle('pk-scroll', wantScroll());
                if (!scrolling()) { app.style.height = ''; app.style.paddingBottom = ''; }
            }
            if (scrolling()) {
                if (window.pageYOffset) { window.scrollTo(0, 0); }
                var top = app.getBoundingClientRect().top;
                var h = Math.max(240, Math.floor(window.innerHeight - top)) + 'px';
                if (app.style.height !== h) { app.style.height = h; }
                // spazio per i bottoni fissi del footer
                var fab = document.getElementById('popolatask');
                var fr = fab && fab.parentElement ? fab.parentElement.getBoundingClientRect() : null;
                var reserve = fr && fr.height ? Math.max(16, app.getBoundingClientRect().bottom - fr.top + 8) : 16;
                var footer = tail.parentNode === app ? tail.offsetHeight : 0;
                var pad = Math.max(12, Math.round(reserve - footer)) + 'px';
                if (app.style.paddingBottom !== pad) { app.style.paddingBottom = pad; }
            }
            fitMain();
            fitSide();
            fitBar();
            markStuck();
        }
        // la colonna dei filtri (e la sua maniglia) e' sempre a tutta altezza: filtri + elenco arrivano almeno in fondo
        // all'area che scorre, anche con poche righe (con tante righe sono alti quanto l'elenco, come prima)
        function fitMain() {
            var main = $('.pk-main');
            if (!main) { return; }
            var mh = '';
            if (scrolling() && window.innerWidth > 720) {
                // in px dell'area che scorre (non zoomata); la colonna sta in un figlio zoomato: si divide per lo zoom
                var topIn = main.getBoundingClientRect().top - app.getBoundingClientRect().top + app.scrollTop;
                var footer = tail.parentNode === app ? tail.offsetHeight : 0;
                var free = app.clientHeight - topIn - (parseFloat(app.style.paddingBottom) || 0) - footer;
                if (free > 120) { mh = Math.floor(free / zf()) - 1 + 'px'; }
            }
            if (main.style.minHeight !== mh) { main.style.minHeight = mh; }
        }
        // contenuto della colonna fermo in alto solo se ci sta fra la cima del contenuto e la bolla della chat
        function fitSide() {
            var inner = $('.pk-sidein');
            if (!inner) { return; }
            var on = false;
            if (scrolling() && window.innerWidth > 720 && !root.classList.contains('pk-noside')) {
                var top = app.getBoundingClientRect().top + 12;
                var bub = document.querySelector('.chatbubbles'), br = bub ? bub.getBoundingClientRect() : null;
                var limit = br && br.height && br.top > top + 260 ? br.top - 12 : window.innerHeight - 120;
                on = inner.offsetHeight * zf() <= limit - top;
            }
            inner.classList.toggle('pk-stick', on);
        }
        function schedule() { if (!fitTimer) { fitTimer = setTimeout(fit, 30); } }

        /* --- barra degli strumenti fissa in alto (.pk-fixbar, .pk-fixtabs; Linee Guida, sezione 6) -------- */
        // cime in px del modulo (offsetHeight, come --pk-stick di pkApp.sel; 1px di sovrapposizione fra i blocchi, cosi'
        // fra l'uno e l'altro non si vede la riga che passa sotto): --pk-fixa per le linguette, --pk-fixh per
        // l'intestazione della lista; scroll-padding di quello che scorre (il fuoco da tastiera non finisce sotto la
        // barra); --pk-fixgap = spazio in cima (padding) di .pk-listpage che scorre, coperto di bianco con la pagina scesa
        // (pk-fixsu, in markStuck). I blocchi si cercano a ogni giro: lo script del modulo puo' metterli dopo init
        function sticky(e) { return !!e && e.offsetHeight > 0 && getComputedStyle(e).position === 'sticky'; }
        var fixSeen = [];
        var fixRO = window.ResizeObserver ? new ResizeObserver(function () { fitBar(); markStuck(); }) : null;
        function fixWatch(e) {
            if (e && fixRO && fixSeen.indexOf(e) < 0) { fixSeen.push(e); fixRO.observe(e); }
        }
        function fitBar() {
            var a = $('.pk-fixbar'), b = $('.pk-fixtabs');
            if (!a) { return; }
            app.classList.add('pk-fixon');
            var th = $('table.pk-sticky > thead');
            // la riga della selezione che compare, la barra che va a capo, le colonne che si nascondono
            fixWatch(a);
            fixWatch(b);
            fixWatch(th);
            var ha = sticky(a) ? a.offsetHeight : 0, h = ha + (sticky(b) ? b.offsetHeight : 0);
            app.style.setProperty('--pk-fixa', Math.max(0, ha - 1) + 'px');
            app.style.setProperty('--pk-fixh', Math.max(0, h - 1) + 'px');
            var gap = scrolling() ? parseFloat(getComputedStyle(app).paddingTop) || 0 : 0;
            a.style.setProperty('--pk-fixgap', gap ? Math.ceil(gap / zf()) + 1 + 'px' : '0px');
            var px = ha ? a.getBoundingClientRect().height + (h > ha ? b.getBoundingClientRect().height : 0) : 0;
            if (px && th && th.offsetHeight) { px += th.getBoundingClientRect().height; }
            (scrolling() ? app : root).style.scrollPaddingTop = px ? Math.ceil(px) + 8 + 'px' : '';
            (scrolling() ? root : app).style.scrollPaddingTop = '';
        }

        /* --- intestazione ferma delle liste (table.pk-sticky) ------------------------------------------ */
        // con la barra fissa l'intestazione si ferma sotto di lei; l'ombra va sotto l'intestazione quando e' ferma,
        // altrimenti sotto il blocco fermo piu' basso (is-stuck), solo quando la pagina e' scesa
        var stuckFrame = 0;
        function markStuck() {
            stuckFrame = 0;
            var top0 = scrolling() ? app.getBoundingClientRect().top : 0;
            var a = $('.pk-fixbar'), b = $('.pk-fixtabs'), last = sticky(b) ? b : (sticky(a) ? a : null), lb = 0, up = false, thOn = false;
            if (a && last) {
                lb = last.getBoundingClientRect().bottom;
                up = a.parentNode.getBoundingClientRect().top < top0 - 1;
            }
            $$('table.pk-sticky').forEach(function (table) {
                var th = table.tHead, on = false;
                if (th && th.offsetHeight && table.offsetParent) {
                    var t0 = a && last ? lb : top0;
                    var r = table.getBoundingClientRect();
                    on = r.top < t0 - 1 && r.bottom > t0 + th.offsetHeight * 2;
                }
                table.classList.toggle('is-stuck', on);
                thOn = thOn || on;
            });
            if (a) {
                a.classList.toggle('is-stuck', up && !thOn && last === a);
                a.classList.toggle('pk-fixsu', up && scrolling());
            }
            if (b) { b.classList.toggle('is-stuck', up && !thOn && last === b); }
        }
        document.addEventListener('scroll', function () {
            if (!stuckFrame) { stuckFrame = requestAnimationFrame(markStuck); }
        }, { capture: true, passive: true });

        /* --- colonna dei filtri: si nasconde (x) e si riapre (.pk-sidebtn) ------------------------------ */
        var sideX = $('[data-pk-sidex]'), sideBtns = $$('.pk-sidebtn');
        function shown(el) { return !!(el && !el.hidden && !el.disabled && el.getClientRects().length); }
        function focusTo(el, mouse) {
            if (!el) { return false; }
            // col mouse la lista non deve saltare: niente scorrimento
            try { el.focus({ preventScroll: !!mouse }); } catch (e) { el.focus(); }
            return document.activeElement === el;
        }
        // il bottone premuto sparisce e il fuoco cadrebbe sul BODY: chiudendo va al «Filtri» visibile; riaprendo, da
        // tastiera al primo campo dei filtri, col mouse o col tocco al titolo «Filtri» (niente tastiera del tablet)
        function sideFocus(off, mouse) {
            var i;
            if (off) {
                for (i = 0; i < sideBtns.length; i++) { if (shown(sideBtns[i]) && focusTo(sideBtns[i], mouse)) { return; } }
                return;
            }
            var side = $('.pk-side');
            if (!side) { return; }
            if (!mouse) {
                var f = side.querySelectorAll('.pk-filter input:not([type="hidden"]):not([tabindex="-1"]), .pk-filter select:not([tabindex="-1"]), .pk-filter textarea:not([tabindex="-1"])');
                for (i = 0; i < f.length; i++) { if (shown(f[i]) && focusTo(f[i], false)) { return; } }
            }
            var title = side.querySelector('.pk-sidet');
            if (title) {
                if (!title.hasAttribute('tabindex')) { title.setAttribute('tabindex', '-1'); }
                if (focusTo(title, mouse)) { return; }
            }
            if (shown(sideX)) { focusTo(sideX, mouse); }
        }
        function setSide(off, ev) {
            root.classList.toggle('pk-noside', off);
            sideBtns.forEach(function (b) { b.hidden = !off; });
            store(key + '.side', off ? '0' : '1');
            schedule();
            // detail del clic: 0 = tastiera (Invio, spazio), 1 o piu' = mouse o tocco
            if (ev) { sideFocus(off, ev.detail > 0); }
        }
        sideBtns.forEach(function (b) {
            b.hidden = !root.classList.contains('pk-noside');
            b.addEventListener('click', function (e) { setSide(false, e); });
        });
        if (sideX) { sideX.addEventListener('click', function (e) { setSide(true, e); }); }

        /* --- maniglia fra filtri e contenuto --------------------------------------------------------- */
        (function () {
            var grip = $('.pk-sidegrip'), side = $('.pk-side'), main = $('.pk-main');
            if (!grip || !side || !main) { return; }
            var MIN = 220, DEF = 272;
            function max() { return Math.max(MIN, Math.min(560, Math.round(main.offsetWidth * 0.45))); }
            function cur() { return side.offsetWidth; }
            function set(w, save) {
                w = Math.round(Math.max(MIN, Math.min(max(), w)));
                root.style.setProperty('--pk-sidew', w + 'px');
                grip.setAttribute('aria-valuenow', String(w));
                if (save) { store(key + '.sidew', String(w)); }
                schedule();
            }
            function reset() {
                root.style.removeProperty('--pk-sidew');
                store(key + '.sidew', '');
                grip.setAttribute('aria-valuenow', String(DEF));
                schedule();
            }
            grip.setAttribute('aria-valuemax', String(max()));
            grip.setAttribute('aria-valuenow', String(cur() || DEF));
            grip.addEventListener('pointerdown', function (e) {
                if (e.button !== 0) { return; }
                e.preventDefault();
                // il puntatore si muove in px dello schermo, la colonna e' nel modulo con lo zoom: si divide
                var x0 = e.clientX, w0 = cur(), z = zf();
                grip.setPointerCapture(e.pointerId);
                grip.classList.add('on');
                root.classList.add('pk-resizing');
                function move(ev) { set(w0 + (ev.clientX - x0) / z, false); }
                function up() {
                    grip.removeEventListener('pointermove', move);
                    grip.removeEventListener('pointerup', up);
                    grip.removeEventListener('pointercancel', up);
                    grip.classList.remove('on');
                    root.classList.remove('pk-resizing');
                    set(cur(), true);
                }
                grip.addEventListener('pointermove', move);
                grip.addEventListener('pointerup', up);
                grip.addEventListener('pointercancel', up);
            });
            grip.addEventListener('dblclick', reset);
            grip.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(cur() + (e.key === 'ArrowRight' ? 16 : -16), true); }
                else if (e.key === 'Home') { e.preventDefault(); reset(); }
            });
        })();

        /* --- da telefono: "Filtri" apre e chiude i campi ----------------------------------------------- */
        $$('[data-pk-fmob]').forEach(function (b) {
            var card = b.closest('.pk-side');
            if (!card) { return; }
            b.addEventListener('click', function () {
                var on = card.classList.toggle('pk-fopen');
                b.setAttribute('aria-expanded', on ? 'true' : 'false');
            });
        });

        /* --- avvio -------------------------------------------------------------------------------------- */
        if (!(window.matchMedia && window.matchMedia('print').matches)) {
            if (isList) { adopt(); }
            if (wantScroll()) { root.classList.add('pk-scroll'); }
            fit();
            window.addEventListener('resize', schedule);
            window.addEventListener('load', function () { if (isList) { adopt(); } schedule(); });
            if (isList && window.MutationObserver) { new MutationObserver(function () { adopt(); schedule(); }).observe(document.body, { childList: true }); }
            if (window.ResizeObserver) {
                var ro = new ResizeObserver(schedule);
                ro.observe(app);
                ro.observe(tail);
                if ($('.pk-sidein')) { ro.observe($('.pk-sidein')); }
                for (var e = app.previousElementSibling; e; e = e.previousElementSibling) { ro.observe(e); }
                // messaggi o testata che cambiano altezza spostano la cima di filtri ed elenco (fitMain)
                if ($('.pk-main')) { for (var m = $('.pk-main').previousElementSibling; m; m = m.previousElementSibling) { ro.observe(m); } }
            }
        }
        window.addEventListener('beforeprint', function () {
            root.classList.remove('pk-scroll');
            app.style.height = '';
            var main = $('.pk-main');
            if (main) { main.style.minHeight = ''; }
        });
        window.addEventListener('afterprint', function () { if (wantScroll()) { root.classList.add('pk-scroll'); } schedule(); });

        lastPage = { zf: zf, refit: schedule };
        return lastPage;
    }
    var lastPage = null;   // l'ultima pagina avviata, per pkList.refit()

    window.pkList = { init: init, refit: function () { if (lastPage) { lastPage.refit(); } } };
})();
