/*
 * /header/plank_app.js — aiuti JS comuni dei moduli scritti a mano: UN solo oggetto globale, window.pkApp.
 * Senza librerie, sintassi ES5 come gli altri JS di /header; stile in /header/plank_app.css (plank_app_css()).
 * Sono le regole delle Linee Guida Grafica Plank (sezioni 4-6) scritte una volta sola: finora ogni modulo ne aveva
 * una copia (plank/invoices-v2 iv.js, plank/rates-v2 rt.js, plank/CreditCheck ck.js), che resta dov'e'.
 *
 *   pkApp.init({ csrf, lang, app, frameCss, msgs })      avvio (di solito dal JSON #pk-app-boot di plank_app_script())
 *   pkApp.api.get(url, params, o) / pkApp.api.post(url, data, o)
 *                                   fetch JSON: token CSRF, 401 -> login, timeout, rete -> Promise
 *   pkApp.toast(msg, kind, o) · pkApp.busy() · pkApp.fail(e)    messaggio a comparsa, uno alla volta, in basso
 *   pkApp.confirmBox(o)             conferma nel modulo (mai window.confirm) -> Promise<boolean>; anche [data-pk-confirm]
 *   pkApp.modal(o)                  modale pk-backdrop/pk-modal a strati, con contenuto o con un iframe; dal 2026-11-22 il
 *                                   clic fuori non la chiude e si sposta trascinando la testata (Linee Guida, sezione 6,
 *                                   «Modale»: opzioni outside e drag per i casi speciali)
 *   pkApp.actions(o)                pannello «Azioni»: gruppi a sinistra, voci a destra; da telefono dal basso
 *   pkApp.blocks(o)                 elenco a blocchi keyset: 50 righe, 3 blocchi da soli, poi «Carica altre»
 *   pkApp.sel(o)                    selezione tenuta fra i blocchi (Maiusc = intervallo) e riga della selezione
 *   pkApp.zf()                      zoom del modulo (--pk-z di plank_list.css): le misure dello schermo si dividono
 *   pkApp.upload(url, fd, o)        invio di un file con la barra dell'avanzamento vero, senza velo (dal 2026-11-27)
 *   pkApp.csvSepField(def) / csvSepEl(def)   separatore del CSV a scelta nel dialogo di Esporta (dal 2026-11-27)
 * Documentazione: /header/README.md, sezione «Aiuti JS comuni (plank_app.*)».
 */
(function () {
    'use strict';

    if (window.pkApp) { return; }   // incluso due volte: resta il primo

    var doc = document, root = doc.documentElement;
    var C = { csrf: '', lang: '', app: null, frameCss: '', msgs: '', zoomVar: '--pk-z', paths: {} };
    var KEYS = ['csrf', 'lang', 'app', 'frameCss', 'msgs', 'zoomVar'];
    var inited = false;

    /* --- utilita' ------------------------------------------------------------------------------------------------ */
    function $(s, r) { return (r || doc).querySelector(s); }
    function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
    function pick(x) {
        if (!x) { return null; }
        if (typeof x === 'string') { return doc.querySelector(x); }
        return x.nodeType === 1 ? x : null;
    }
    function isIt() { return String(C.lang || root.getAttribute('lang') || 'it').toLowerCase().indexOf('it') === 0; }
    function t(it, en) { return isIt() ? it : en; }
    function esc(s) {
        return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    // el('button', { class: 'pk-btn', text: 'OK', type: 'button' }, htmlFacoltativo)
    function el(tag, attrs, html) {
        var e = doc.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                var v = attrs[k];
                if (v === null || v === undefined || v === false) { return; }
                if (k === 'class') { e.className = v; } else if (k === 'text') { e.textContent = v; } else { e.setAttribute(k, v === true ? '' : v); }
            });
        }
        if (html !== undefined && html !== null) { e.innerHTML = html; }
        return e;
    }
    function nf(n, dec) {
        var d = dec || 0;
        return Number(n || 0).toLocaleString(isIt() ? 'it-IT' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    function absUrl(u) { try { return new URL(u, location.href).href; } catch (e) { return String(u || ''); } }
    function visible(x) { return !!(x.offsetWidth || x.offsetHeight || x.getClientRects().length); }
    function noop() { /* niente */ }
    function later(e) { setTimeout(function () { throw e; }, 0); }   // l'errore di un callback del modulo resta in console

    /* icone a linea singola: stessi disegni di plank_icons.php; plank_app_script() passa tutti gli altri */
    var PATHS = {
        x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
        check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
        chevron: '<path d="m9.5 6 6 6-6 6"/>',
        'chevron-down': '<path d="m6 9.5 6 6 6-6"/>',
        list: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>'
    };
    // icon('trash', 16) -> <svg class="pk-i pk-i-trash">; un SVG gia' pronto (plank_header_icon lato server) passa com'e'
    function icon(name, px, cls) {
        if (!name) { return ''; }
        if (String(name).charAt(0) === '<') { return String(name); }
        var p = C.paths[name] || PATHS[name];
        if (!p) { return ''; }
        var s = parseInt(px, 10) > 0 ? parseInt(px, 10) : 18;
        return '<svg class="pk-i pk-i-' + esc(name) + (cls ? ' ' + esc(cls) : '') + '" width="' + s + '" height="' + s
            + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"'
            + ' stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
    }

    /* --- avvio ---------------------------------------------------------------------------------------------------- */
    function readBoot(id) {
        var b = doc.getElementById(id || 'pk-app-boot');
        if (!b) { return {}; }
        try {
            var j = JSON.parse(b.textContent || '{}');
            return j && typeof j === 'object' ? j : {};
        } catch (e) { return {}; }
    }
    // o: { csrf, lang ('it'|'en'), app (selettore o elemento), frameCss, msgs, zoomVar, icons, boot (id del JSON) }.
    // La prima volta legge anche il JSON di plank_app_script() e il <meta name="pk-csrf">; le volte dopo cambia solo
    // le chiavi passate
    function init(o) {
        o = o || {};
        if (!inited) {
            var b = readBoot(o.boot);
            KEYS.forEach(function (k) { if (b[k] !== undefined && b[k] !== null && b[k] !== '') { C[k] = b[k]; } });
            if (b.icons && typeof b.icons === 'object') { C.paths = b.icons; }
            var meta = $('meta[name="pk-csrf"]') || $('meta[name="csrf-token"]');
            if (!C.csrf && meta) { C.csrf = meta.getAttribute('content') || ''; }
        }
        KEYS.forEach(function (k) { if (o[k] !== undefined && o[k] !== null && o[k] !== '') { C[k] = o[k]; } });
        if (o.icons && typeof o.icons === 'object') { Object.keys(o.icons).forEach(function (k) { C.paths[k] = o.icons[k]; }); }
        if (C.frameCss) { C.frameCss = absUrl(C.frameCss); }
        inited = true;
        return window.pkApp;
    }
    function ensure() { if (!inited) { init(); } }

    // contenitore del modulo: modale, messaggio e pannello vanno qui dentro (figli diretti), cosi' prendono lo zoom
    // al 90% del modulo come in plank/invoices-v2. Ripiego: .pk-wrap.pk-dense, .pk-wrap, body
    function host() {
        ensure();
        var a = pick(C.app);
        if (!a || !doc.contains(a)) { a = $('.pk-wrap.pk-dense') || $('.pk-wrap') || doc.body; }
        return a;
    }
    // zoom del modulo (plank_list.css: --pk-z = 0.9 da 721px): getBoundingClientRect e innerHeight sono in px dello
    // schermo, i px scritti negli stili di un figlio del modulo vengono ridotti dallo zoom: le misure si dividono per zf()
    function zf(e) {
        var a = pick(e) || host();
        var z = a ? parseFloat(getComputedStyle(a).getPropertyValue(C.zoomVar)) : 1;
        return z > 0 ? z : 1;
    }

    /* --- messaggio a comparsa (Linee Guida, sezione 4) -------------------------------------------------------------- */
    var TO = { el: null, timer: 0, busyTimer: 0, busyOn: false, busyTok: null };
    function toastEl() {
        if (!TO.el || !doc.contains(TO.el)) {
            TO.el = el('div', { class: 'pk-toast', role: 'status', 'aria-live': 'polite' });
            host().appendChild(TO.el);
        }
        return TO.el;
    }
    // kind: 'ok' | 'error' | 'info' (default) | 'busy'. o: { href, label, target } link, { fn, label } bottone, { ms }.
    // Uno solo alla volta: il nuovo sostituisce il vecchio. Dura 3 s, 6 s se e' un errore, 8 s con un link o un bottone
    function toast(msg, kind, o) {
        o = o || {};
        clearTimeout(TO.busyTimer);
        TO.busyTimer = 0;
        if (msg === null || msg === undefined || msg === '') { return null; }
        var box = toastEl();
        clearTimeout(TO.timer);
        kind = kind === 'ok' || kind === 'error' || kind === 'busy' ? kind : 'info';
        box.className = 'pk-toast ' + kind;
        box.setAttribute('role', kind === 'error' ? 'alert' : 'status');
        box.innerHTML = '';
        if (kind === 'busy') { box.appendChild(el('span', { class: 'pk-spin', 'aria-hidden': 'true' })); }
        box.appendChild(el('span', { class: 'pk-toast-t', text: String(msg) }));
        var act = false;
        if (o.href) {
            act = true;
            var a = el('a', { href: o.href, target: o.target || null, rel: o.target ? 'noopener' : null, text: o.label || t('Apri', 'Open') });
            a.addEventListener('click', function () { setTimeout(hideToast, 0); });
            box.appendChild(a);
        } else if (typeof o.fn === 'function') {
            act = true;
            var b = el('button', { type: 'button', text: o.label || 'OK' });
            b.addEventListener('click', function () { hideToast(); o.fn(); });
            box.appendChild(b);
        }
        void box.offsetWidth;   // riparte la transizione
        box.classList.add('on');
        TO.busyOn = kind === 'busy';
        TO.busyTok = null;
        var ms = o.ms > 0 ? o.ms : (kind === 'busy' ? 0 : (act ? 8000 : (kind === 'error' ? 6000 : 3000)));
        if (ms) { TO.timer = setTimeout(hideToast, ms); }
        return box;
    }
    function hideToast() {
        clearTimeout(TO.timer);
        TO.busyOn = false;
        if (TO.el) { TO.el.classList.remove('on'); }
    }
    // operazione che dura piu' di 600 ms: «Operazione in corso…». Ritorna la funzione che la chiude (o la annulla)
    function busy(text) {
        clearTimeout(TO.busyTimer);
        var me = {};
        var tm = setTimeout(function () {
            toast(text || t('Operazione in corso…', 'Working…'), 'busy');
            TO.busyTok = me;
        }, 600);
        TO.busyTimer = tm;
        return function stop() {
            if (TO.busyTimer === tm) { clearTimeout(tm); TO.busyTimer = 0; }
            if (TO.busyOn && TO.busyTok === me) { hideToast(); }
        };
    }
    // .catch(pkApp.fail): l'errore come messaggio, se non l'ha gia' mostrato pkApp (rete, sessione scaduta)
    function fail(e) {
        if (!e || e.shown || e.aborted) { return; }
        toast(e.message || String(e), 'error');
        e.shown = true;
    }

    /* --- sessione scaduta (Linee Guida, sezione 6): messaggio e, dopo 1,5 s, ricarica della pagina ----------------------
       il server salva l'indirizzo (filtri compresi), manda al login dell'area e dopo il login riporta qui */
    var loginShown = false;
    function showLogin(text) {
        if (loginShown) { return; }
        loginShown = true;
        var msg = text || t('Sessione scaduta: effettua di nuovo il login.', 'Session expired: log in again.');
        var box = C.msgs ? pick(C.msgs) : null;
        if (box) {
            box.insertBefore(el('div', { class: 'pk-msg error', role: 'alert' }, esc(msg) + ' <a href="' + esc(location.href) + '">'
                + esc(t('Vai al login', 'Go to login')) + '</a>'), box.firstChild);
        }
        // niente ciclo (2026-11-23): dopo 2 ricariche per un «non loggato» a meno di 2 minuti l'una dall'altra, senza una risposta
        // buona in mezzo, resta il messaggio con il link e la pagina non si ricarica piu' da sola (un indirizzo che risponde
        // sempre 401 la ricaricava all'infinito). Il contatore vale 2 minuti: due sessioni scadute a ore di distanza nella stessa
        // scheda ricaricano tutte e due. Senza sessionStorage (bloccato, pieno) niente ricarica da sola: resta il link.
        var nr = 2;
        try {
            var lr = String(window.sessionStorage.getItem('pk.loginReload') || '').split('|'), adesso = new Date().getTime();
            nr = (adesso - (+lr[1] || 0) < 120000) ? (+lr[0] || 0) : 0;
            window.sessionStorage.setItem('pk.loginReload', (nr + 1) + '|' + adesso);
        } catch (e) { nr = 2; }
        if (nr < 2) {
            toast(msg + ' ' + t('Ti porto al login…', 'Taking you to the login…'), 'error', { ms: 10000 });
            setTimeout(function () { location.reload(); }, 1500);
        } else {
            toast(msg, 'error', { ms: 10000 });
        }
    }
    function isLoginPath(p) { return /\/login\.php$/i.test(String(p || '')); }

    /* --- API JSON del modulo ---------------------------------------------------------------------------------------- */
    // oggetto -> coppie: array come k[]=v, oggetti come k[kk]=v, vero/falso come 1/0, null e undefined saltati
    function pairs(obj, pre, out) {
        Object.keys(obj || {}).forEach(function (k) {
            var v = obj[k], name = pre ? pre + '[' + k + ']' : k;
            if (v === null || v === undefined) { return; }
            if (Array.isArray(v)) {
                v.forEach(function (x) { out.push([name + '[]', x === null || x === undefined ? '' : String(x)]); });
            } else if (typeof v === 'object') {
                pairs(v, name, out);
            } else if (typeof v === 'boolean') {
                out.push([name, v ? '1' : '0']);
            } else {
                out.push([name, String(v)]);
            }
        });
        return out;
    }
    function withQuery(url, params) {
        var q = '';
        if (typeof params === 'string') {
            q = params.replace(/^[?&]/, '');
        } else if (window.URLSearchParams && params instanceof URLSearchParams) {
            q = params.toString();
        } else if (params) {
            q = pairs(params, '', []).map(function (kv) { return encodeURIComponent(kv[0]) + '=' + encodeURIComponent(kv[1]); }).join('&');
        }
        return q ? url + (url.indexOf('?') >= 0 ? '&' : '?') + q : url;
    }
    function errText(res) {
        if (!res) { return t('Operazione non riuscita: riprova.', 'Operation failed: try again.'); }
        if (res.error === 'timeout' || (res.timeout && !res.error)) {
            return t('Ricerca troppo ampia o database lento: aggiungi un filtro e riprova.', 'Search too broad or slow database: add a filter and try again.');
        }
        if (res.error === 'db') { return t('Il database non ha risposto: riprova tra poco.', 'The database did not answer: try again shortly.'); }
        if (res.error === 'csrf') { return t('La pagina è scaduta: ricaricala e riprova.', 'The page has expired: reload it and try again.'); }
        if (res.error === 'forbidden' || res.error === 'perm') { return t('Non hai il permesso per questa operazione.', 'You do not have the permission for this operation.'); }
        return String(res.error || res.message || t('Operazione non riuscita: riprova.', 'Operation failed: try again.'));
    }
    // risposta -> oggetto JSON con ok (e login). Una risposta non JSON diventa un errore leggibile
    function parse(r) {
        var st = r.status, path = '';
        try { path = new URL(r.url, location.href).pathname; } catch (e) { path = ''; }
        if (r.redirected && isLoginPath(path)) { return { ok: false, login: true }; }   // rimandato al login dell'area
        return r.text().then(function (txt) {
            var j = null;
            try { j = JSON.parse(txt); } catch (e) { j = null; }
            if (Array.isArray(j)) { j = { ok: r.ok, data: j }; }
            if (!j || typeof j !== 'object') {
                if (st === 401) { return { ok: false, login: true }; }
                if (st === 404) { return { ok: false, error: t('Funzione non disponibile: il servizio della pagina non risponde.', 'Feature not available: the page service does not answer.') }; }
                if (st >= 500) { return { ok: false, error: t('Errore del server (HTTP ', 'Server error (HTTP ') + st + t('): riprova tra poco.', '): try again shortly.') }; }
                return { ok: false, error: t('Risposta non valida dal server: ricarica la pagina e riprova.', 'Invalid answer from the server: reload the page and try again.') };
            }
            if (st === 401 || j.login) { j.ok = false; j.login = true; } else if (j.ok === undefined) { j.ok = r.ok; }
            return j;
        });
    }
    // o: { busy (POST: si'), busyText, quiet (niente messaggio per la rete), signal, headers, json (corpo JSON) }
    function request(method, url, data, o) {
        ensure();
        o = o || {};
        var post = method === 'POST';
        var h = { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' };
        if (o.headers) { Object.keys(o.headers).forEach(function (k) { h[k] = o.headers[k]; }); }
        var opt = { method: method, credentials: 'same-origin', headers: h };
        if (o.signal) { opt.signal = o.signal; }
        if (post) {
            h['X-CSRF-Token'] = C.csrf;
            if (o.json) {
                h['Content-Type'] = 'application/json';
                opt.body = JSON.stringify(data || {});
            } else if (window.FormData && data instanceof FormData) {
                if (!data.has('csrf')) { data.append('csrf', C.csrf); }
                opt.body = data;
            } else {
                var body = new URLSearchParams();
                body.set('csrf', C.csrf);
                pairs(data, '', []).forEach(function (kv) { body.append(kv[0], kv[1]); });
                opt.body = body;
            }
        } else {
            url = withQuery(url, data);
        }
        var stop = (o.busy === undefined ? post : o.busy) ? busy(o.busyText) : noop;
        var status = 0;
        return fetch(url, opt).then(function (r) { status = r.status; return parse(r); }).then(null, function (err) {
            if (err && err.name === 'AbortError') { return { ok: false, aborted: true }; }
            return { ok: false, network: true, error: t('Connessione non riuscita: controlla la rete e riprova.', 'Connection failed: check the network and try again.') };
        }).then(function (res) {
            stop();
            if (res && res.ok) { try { window.sessionStorage.removeItem('pk.loginReload'); } catch (e) { /* niente */ } return res; }
            var e = new Error(res && res.aborted ? 'aborted' : errText(res));
            e.res = res;
            e.status = status;
            e.login = !!(res && res.login);
            e.network = !!(res && res.network);
            e.aborted = !!(res && res.aborted);
            e.timeout = !!(res && (res.timeout || res.error === 'timeout'));
            e.shown = false;
            if (e.login) {
                showLogin(res && typeof res.error === 'string' && res.error.indexOf(' ') > 0 ? res.error : '');
                e.shown = true;
            } else if (e.aborted) {
                e.shown = true;
            } else if (e.network && !o.quiet) {
                toast(e.message, 'error');
                e.shown = true;
            }
            throw e;
        });
    }
    var api = {
        get: function (url, params, o) { return request('GET', url, params, o); },
        post: function (url, data, o) { return request('POST', url, data, o); }
    };

    /* --- modale a strati (pk-backdrop / pk-modal) ------------------------------------------------------------------- */
    var LAYERS = [], mSeq = 0;
    var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]),'
        + ' textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
    function focusables(box) { return $$(FOCUSABLE, box).filter(visible); }
    // o: { title, sub, html | node | url, width, height (iframe), frameCss (false = nessuno), cls, onClose(why), onLoad,
    //      outside (true = il clic fuori chiude; di base no, Linee Guida sezione 6 «Modale», 2026-11-22), drag (false =
    //      ferma; di base si sposta trascinando la testata da 721px), noEsc; noOutside resta accettato e non serve piu' }.
    //      Ritorna il livello: { el, box, body, frame, close(why), setTitle(s), setSub(s) }. why: 'user' (x, Esc, clic
    //      fuori con outside), 'done', 'parent', 'login' o quello passato a close()
    function modal(o) {
        ensure();
        if (typeof o === 'string') { o = { html: o }; }
        o = o || {};
        var n = ++mSeq;
        var bd = el('div', { class: 'pk-backdrop pk-appbd' });
        bd.style.zIndex = String(2000 + LAYERS.length * 10);
        var box = el('div', { class: 'pk-modal' + (o.cls ? ' ' + o.cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pk-mt-' + n, tabindex: '-1' });
        var head = el('div', { class: 'pk-mhead' + (o.drag === false ? '' : ' pk-mdrag') });
        var hl = el('div', { class: 'pk-mtitles' });
        var title = el('div', { class: 'idn', id: 'pk-mt-' + n, text: o.title || '' });
        var sub = el('div', { class: 'sub', text: o.sub || '' });
        sub.hidden = !o.sub;
        hl.appendChild(title);
        hl.appendChild(sub);
        var x = el('button', { type: 'button', class: 'pk-x', 'data-pk-close': true, 'aria-label': t('Chiudi', 'Close'), title: t('Chiudi', 'Close') }, icon('x', 16));
        head.appendChild(hl);
        head.appendChild(x);
        var body = el('div', { class: 'pk-mbody' });
        box.appendChild(head);
        box.appendChild(body);
        bd.appendChild(box);
        if (o.width) { box.style.width = 'min(' + Math.round(o.width) + 'px, 100%)'; }
        // noOutside vero di base: chiude con il clic fuori solo chi passa outside: true (il modulo puo' ancora cambiarlo
        // sul livello, come prima)
        var L = { el: bd, box: box, body: body, frame: null, closed: false, onClose: o.onClose || null,
            noOutside: o.outside !== true, noEsc: !!o.noEsc, lastFocus: doc.activeElement, poll: 0, dx: 0, dy: 0, ro: null };
        L.close = function (why) { modalClose(L, why || 'done'); };
        L.setTitle = function (s) { title.textContent = s || ''; };
        L.setSub = function (s) { sub.textContent = s || ''; sub.hidden = !s; };
        if (MENU) { menuClose(); }
        LAYERS.push(L);
        host().appendChild(bd);
        // finestra spostata che cresce o cambia (es. il dialogo diventa il risultato): rientra nello schermo
        if (window.ResizeObserver) {
            L.ro = new ResizeObserver(function () { if (!DRAG || DRAG.L !== L) { mFit(L); } });
            L.ro.observe(box);
        }
        if (o.url) { frameInto(L, o); } else if (o.node) { body.appendChild(o.node); } else { body.innerHTML = o.html || ''; }
        bd.classList.add('open');
        setTimeout(function () {
            if (L.closed) { return; }
            // primo campo visibile: un campo dentro una parte nascosta non prende il fuoco e lo lascerebbe fuori
            var f = $$('[data-autofocus]', box).filter(visible)[0]
                || $$('input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled])', body).filter(visible)[0];
            if (!f && !L.frame) { f = focusables(body)[0]; }
            (f || x).focus();
        }, 30);
        return L;
    }
    function modalClose(L, why) {
        if (!L || L.closed) { return; }
        var i = LAYERS.indexOf(L);
        while (i >= 0 && LAYERS.length - 1 > i) { modalClose(LAYERS[LAYERS.length - 1], 'parent'); }   // prima quelli sopra
        if (i >= 0) { LAYERS.splice(i, 1); }
        L.closed = true;
        clearInterval(L.poll);
        if (L.ro) { L.ro.disconnect(); L.ro = null; }
        if (DRAG && DRAG.L === L) { dragEnd(); }   // chiusa (Esc) mentre si trascinava
        if (L.frame) { try { L.frame.removeAttribute('src'); } catch (e) { /* niente */ } }
        if (L.el.parentNode) { L.el.parentNode.removeChild(L.el); }
        if (L.lastFocus && L.lastFocus.focus && doc.contains(L.lastFocus)) { try { L.lastFocus.focus(); } catch (e) { /* niente */ } }
        var cb = L.onClose;
        L.onClose = null;
        if (cb) { try { cb(why || 'user'); } catch (e) { later(e); } }
    }
    modal.top = function () { return LAYERS[LAYERS.length - 1] || null; };
    modal.closeAll = function (why) { while (LAYERS.length) { modalClose(LAYERS[LAYERS.length - 1], why || 'parent'); } };

    /* --- modale spostabile (Linee Guida, sezione 6, «Modale»; 2026-11-22) ------------------------------------------------
       Si trascina la testata .pk-mhead.pk-mdrag (non la x, i link e i campi; non il testo di titolo e sottotitolo, che si
       seleziona e si copia), da 721px (da telefono la modale prende gia' tutta la larghezza e resta ferma), con mouse,
       penna o dito. transform sul .pk-modal in px del modulo (lo spostamento del puntatore diviso per zf()), sempre tutta
       dentro la finestra del browser (su un lato dove non ci sta non si sposta); parte dopo 3px, cosi' un clic non sposta
       niente; mentre si trascina il velo .pk-dragveil sopra tutto (l'iframe non si prende il puntatore) e .pk-dragging sul
       contenitore (niente selezione). Doppio clic sullo sfondo della testata = al suo posto; doppio clic sul testo =
       seleziona la parola. Ogni apertura parte dal suo posto (il box e' nuovo); se la finestra del browser cambia o il
       contenuto cresce e non ci sta piu', rientra (sul lato dove non ci sta torna al suo posto) */
    var DRAG = null, fitFrame = 0;
    var M_CTRL = 'button, a, input, select, textarea, label, [contenteditable], [data-pk-close]';
    var M_TEXT = '.pk-mtitles > .idn, .pk-mtitles > .sub';
    function mClosest(e, s) { return e && e.nodeType === 1 && e.closest ? e.closest(s) : null; }
    function mView() { return { w: root.clientWidth || window.innerWidth, h: root.clientHeight || window.innerHeight }; }
    function mMove(L, x, y) {
        L.dx = Math.round(x) || 0;
        L.dy = Math.round(y) || 0;
        L.box.style.transform = L.dx || L.dy ? 'translate(' + L.dx + 'px, ' + L.dy + 'px)' : '';
        L.box.classList.toggle('pk-moved', !!(L.dx || L.dy));
    }
    // spostamento ammesso su un lato (px dello schermo, dal punto di partenza): tutta dentro; [0, 0] se non ci sta
    function mRange(a, m, v) { return m > v ? [0, 0] : [-a, v - a - m]; }
    // quanto spostare per rientrare (px dello schermo); null se su quel lato non ci sta
    function mBack(a, m, v) { return m > v ? null : (a < 0 ? -a : (a + m > v ? v - a - m : 0)); }
    function mFit(L) {
        if (L.closed || (!L.dx && !L.dy)) { return; }
        if (sheetMode()) { mMove(L, 0, 0); return; }
        var r = L.box.getBoundingClientRect(), v = mView(), z = zf(L.box);
        var bx = mBack(r.left, r.width, v.w), by = mBack(r.top, r.height, v.h);
        var x = bx === null ? 0 : L.dx + bx / z, y = by === null ? 0 : L.dy + by / z;
        if (Math.round(x) !== L.dx || Math.round(y) !== L.dy) { mMove(L, x, y); }
    }
    function mFitAll() { fitFrame = 0; LAYERS.forEach(mFit); }
    function dragEnd(e) {
        if (!DRAG || (e && e.pointerId !== undefined && e.pointerId !== DRAG.id)) { return; }
        var d = DRAG;
        DRAG = null;
        window.removeEventListener('pointermove', dragMove, true);
        window.removeEventListener('pointerup', dragEnd, true);
        window.removeEventListener('pointercancel', dragEnd, true);
        window.removeEventListener('blur', dragEnd);
        d.head.removeEventListener('lostpointercapture', dragEnd);
        try { if (d.head.hasPointerCapture && d.head.hasPointerCapture(d.id)) { d.head.releasePointerCapture(d.id); } } catch (x) { /* niente */ }
        if (d.veil && d.veil.parentNode) { d.veil.parentNode.removeChild(d.veil); }
        d.host.classList.remove('pk-dragging');
    }
    function dragMove(e) {
        var d = DRAG;
        if (!d || (e.pointerId !== undefined && e.pointerId !== d.id)) { return; }
        if (d.L.closed || !doc.contains(d.L.box)) { dragEnd(); return; }
        var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
        if (!d.veil) {
            if (Math.abs(dx) < 3 && Math.abs(dy) < 3) { return; }
            d.veil = el('div', { class: 'pk-dragveil', 'aria-hidden': 'true' });
            d.host.appendChild(d.veil);
            d.host.classList.add('pk-dragging');
        }
        if (e.cancelable) { e.preventDefault(); }
        mMove(d.L, d.tx + Math.max(d.rx[0], Math.min(d.rx[1], dx)) / d.z, d.ty + Math.max(d.ry[0], Math.min(d.ry[1], dy)) / d.z);
    }
    doc.addEventListener('pointerdown', function (e) {
        if (DRAG || e.button !== 0 || e.isPrimary === false || sheetMode()) { return; }
        var head = mClosest(e.target, '.pk-mhead.pk-mdrag'), L = LAYERS[LAYERS.length - 1];
        if (!head || !L || !L.box.contains(head)) { return; }            // solo la finestra in cima
        if (mClosest(e.target, M_CTRL) || mClosest(e.target, M_TEXT)) { return; }   // la x, un link; il testo si seleziona
        e.preventDefault();                                               // niente selezione, il fuoco resta dov'e'
        var r = L.box.getBoundingClientRect(), v = mView();
        DRAG = { L: L, head: head, host: L.el.parentNode || doc.body, id: e.pointerId, x0: e.clientX, y0: e.clientY, tx: L.dx, ty: L.dy,
            z: zf(L.box), rx: mRange(r.left, r.width, v.w), ry: mRange(r.top, r.height, v.h), veil: null };
        try { head.setPointerCapture(e.pointerId); } catch (x) { /* niente: c'e' il velo */ }
        window.addEventListener('pointermove', dragMove, true);
        window.addEventListener('pointerup', dragEnd, true);
        window.addEventListener('pointercancel', dragEnd, true);
        window.addEventListener('blur', dragEnd);
        head.addEventListener('lostpointercapture', dragEnd);
    });
    // doppio clic sullo sfondo della testata: al suo posto (sul testo il browser seleziona la parola)
    doc.addEventListener('dblclick', function (e) {
        var head = mClosest(e.target, '.pk-mhead.pk-mdrag'), L = LAYERS[LAYERS.length - 1];
        if (!head || !L || !L.box.contains(head) || mClosest(e.target, M_CTRL) || mClosest(e.target, M_TEXT)) { return; }
        if (L.dx || L.dy) { mMove(L, 0, 0); }
    });

    // pagina nell'iframe (stesso sito): resta invisibile finche' non e' arrivato il foglio frameCss (stile del modulo per
    // le pagine aperte nei popup, es. assets/ld_frame.css) e torna invisibile quando la pagina se ne va, cosi' non si
    // vede mai senza stile; window.close() dentro la pagina chiude la modale; il login dentro il popup -> sessione scaduta
    function frameInto(L, o) {
        var css = o.frameCss === false ? '' : (o.frameCss ? absUrl(o.frameCss) : C.frameCss);
        L.body.classList.add('pk-mframe');
        var ld = el('div', { class: 'pk-frload', text: t('Caricamento…', 'Loading…') });
        var fr = el('iframe', { class: 'pk-frame', title: o.title || t('Finestra', 'Window') });
        fr.style.visibility = 'hidden';
        var maxH = Math.max(240, Math.round((window.innerHeight * 0.9 - 110) / zf()));
        fr.style.height = Math.min(Math.max(200, o.height || 550), maxH) + 'px';
        L.body.appendChild(ld);
        L.body.appendChild(fr);
        L.frame = fr;
        L.hiddenAt = Date.now();
        function show() { fr.style.visibility = ''; ld.hidden = true; }
        function styleIt() {
            if (L.closed) { return; }
            var d = null;
            try { d = fr.contentDocument; } catch (e) { d = null; }
            if (!d || !d.documentElement) { show(); return; }            // altro sito: niente stile
            if (d.URL === 'about:blank') { return; }
            if (isLoginPath(d.location && d.location.pathname)) { modalClose(L, 'login'); showLogin(); return; }
            // le icone flottanti del footer delle pagine legacy (un <p> senza nome in fondo al body)
            Array.prototype.forEach.call(d.querySelectorAll('body > p'), function (pp) {
                if ((pp.textContent || '').indexOf('☰') >= 0) { pp.style.display = 'none'; }
            });
            var de = d.documentElement;
            if (de.hasAttribute('data-pk-styled')) { show(); return; }
            de.setAttribute('data-pk-styled', '1');
            de.classList.add('pk-inframe');
            try {
                var w = fr.contentWindow;
                w.close = function () { modalClose(L, 'done'); };
                w.addEventListener('pagehide', function () { fr.style.visibility = 'hidden'; ld.hidden = false; L.hiddenAt = Date.now(); });
                d.addEventListener('keydown', function (ev) {
                    if ((ev.key === 'Escape' || ev.key === 'Esc') && !ev.defaultPrevented && modal.top() === L && !L.noEsc) { modalClose(L, 'user'); }
                });
            } catch (e) { /* niente */ }
            if (!css) { show(); return; }
            if (!d.getElementById('pk-framecss')) {
                var ln = d.createElement('link');
                ln.id = 'pk-framecss';
                ln.rel = 'stylesheet';
                ln.href = css;
                ln.onload = show;
                ln.onerror = show;
                (d.head || de).appendChild(ln);
            }
            setTimeout(show, 800);
        }
        // controllo periodico: lo stile arriva appena il documento c'e' (prima di load) e dopo ogni navigazione interna
        L.poll = setInterval(function () {
            if (L.closed) { clearInterval(L.poll); return; }
            var d = null;
            try { d = fr.contentDocument; } catch (e) { clearInterval(L.poll); show(); return; }
            if (d && d.URL !== 'about:blank' && d.readyState !== 'loading' && d.documentElement && !d.documentElement.hasAttribute('data-pk-styled')) {
                styleIt();
            } else if (fr.style.visibility === 'hidden' && Date.now() - L.hiddenAt > 6000) {
                show();
            }
        }, 150);
        fr.addEventListener('load', function () {
            styleIt();
            if (L.closed) { return; }
            if (!o.title) {
                try {
                    var dt = (fr.contentDocument.title || '').trim();
                    if (dt && !/^plank$/i.test(dt)) { L.setTitle(dt); }
                } catch (e) { /* niente */ }
            }
            if (typeof o.onLoad === 'function') { try { o.onLoad(fr, L); } catch (e) { later(e); } }
        });
        fr.src = o.url;
    }

    /* --- conferma (mai window.confirm) ------------------------------------------------------------------------------ */
    // o: { title, text | html, ok, cancel, danger, width, outside } oppure solo il testo. -> Promise<boolean>.
    // danger: OK rosso (pk-btn ghost pk-danger) e il fuoco parte da «Annulla». Si chiude con ×, Esc e «Annulla» (false);
    // dal 2026-11-22 il clic fuori non la chiude (outside: true per il comportamento di prima; noOutside non serve piu')
    function confirmBox(o) {
        if (typeof o === 'string') { o = { text: o }; }
        o = o || {};
        return new Promise(function (resolve) {
            var done = false;
            var box = el('div', { class: 'pk-dlg' });
            if (o.html) { box.appendChild(el('div', { class: 'pk-dlg-t' }, o.html)); } else { box.appendChild(el('p', { class: 'pk-dlg-t', text: o.text || '' })); }
            var bt = el('div', { class: 'pk-dbtns' });
            var no = el('button', { type: 'button', class: 'pk-btn ghost', text: o.cancel || t('Annulla', 'Cancel') });
            var ok = el('button', { type: 'button', class: 'pk-btn' + (o.danger ? ' ghost pk-danger' : ''), text: o.ok || 'OK' });
            (o.danger ? no : ok).setAttribute('data-autofocus', '');
            bt.appendChild(no);
            bt.appendChild(ok);
            box.appendChild(bt);
            var L = modal({ title: o.title || t('Conferma', 'Confirm'), node: box, width: o.width || 520, cls: 'pk-mconfirm',
                outside: o.outside === true,
                onClose: function () { if (!done) { done = true; resolve(false); } } });
            no.addEventListener('click', function () { modalClose(L, 'user'); });
            ok.addEventListener('click', function () {
                if (done) { return; }
                done = true;
                modalClose(L, 'done');
                resolve(true);
            });
        });
    }
    // <a|button data-pk-confirm="Testo" [data-pk-title] [data-pk-ok="Elimina"] [data-pk-danger]>:
    // chiede conferma con confirmBox e poi rifa' il clic (link, submit con il suo bottone, bottone del modulo). Al posto
    // di window.confirm. Il clic fuori non la chiude (2026-11-22): data-pk-nooutside (2026-11-17) resta valido e non serve piu'
    doc.addEventListener('click', function (e) {
        var c = e.target && e.target.closest ? e.target.closest('[data-pk-confirm]') : null;
        if (!c) { return; }
        if (c.pkConfirmed) { c.pkConfirmed = false; return; }
        e.preventDefault();
        e.stopImmediatePropagation();
        confirmBox({ title: c.getAttribute('data-pk-title') || '', text: c.getAttribute('data-pk-confirm'),
            ok: c.getAttribute('data-pk-ok') || '', danger: c.hasAttribute('data-pk-danger') }).then(function (yes) {
            if (!yes || !doc.contains(c)) { return; }
            c.pkConfirmed = true;
            c.click();
        });
    }, true);

    /* --- pannello «Azioni» (Linee Guida, sezione 6) -------------------------------------------------------------------- */
    var MENU = null;   // pannello aperto: { el, bd, btn, P, group, sheet, render, place }
    function sheetMode() { return window.innerWidth <= 720; }
    function menuClose() {
        if (!MENU) { return; }
        var m = MENU;
        MENU = null;
        if (m.el.parentNode) { m.el.parentNode.removeChild(m.el); }
        if (m.bd && m.bd.parentNode) { m.bd.parentNode.removeChild(m.bd); }
        if (m.btn) { m.btn.setAttribute('aria-expanded', 'false'); }
    }
    function menuPlace() {
        if (!MENU) { return; }
        var m = MENU.el;
        if (sheetMode() !== MENU.sheet) { MENU.render(); }   // da desktop a telefono o viceversa
        var cols = $$('.pk-mega-nav, .pk-mega-body', m);
        m.style.top = ''; m.style.left = ''; m.style.bottom = ''; m.style.maxHeight = '';
        cols.forEach(function (c) { c.style.maxHeight = ''; });
        if (MENU.sheet || !MENU.btn) { return; }
        // misure dello schermo (rect, finestra); il pannello e' nel modulo con lo zoom: gli stili si dividono per zf()
        var r = MENU.btn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, z = zf();
        var w = m.offsetWidth * z;
        var left = Math.max(8, Math.min(r.left, vw - w - 8));
        var below = vh - r.bottom - 12, above = r.top - 12, mh;
        if (below >= 220 || below >= above) {
            m.style.top = Math.round((r.bottom + 4) / z) + 'px';
            mh = Math.max(120, Math.round(below / z));
        } else {
            m.style.bottom = Math.round((vh - r.top + 4) / z) + 'px';
            mh = Math.max(120, Math.round(above / z));
        }
        m.style.left = Math.round(left / z) + 'px';
        m.style.maxHeight = mh + 'px';
        cols.forEach(function (c) { c.style.maxHeight = mh + 'px'; });
    }
    function menuKeys(e) {
        var a = doc.activeElement;
        if (!MENU || !a || !MENU.el.contains(a)) { return; }
        var col = a.closest('.pk-mega-nav, .pk-mega-body') || MENU.el;
        var items = $$('.pk-mi, button.pk-mh', col).filter(visible), i = items.indexOf(a), j = -1;
        if (e.key === 'ArrowDown') { j = i < 0 ? 0 : (i + 1) % items.length; }
        else if (e.key === 'ArrowUp') { j = i <= 0 ? items.length - 1 : i - 1; }
        else if (e.key === 'Home') { j = 0; }
        else if (e.key === 'End') { j = items.length - 1; }
        else if (e.key === 'ArrowRight' && a.classList.contains('pk-mgnav')) {
            var f = $$('.pk-mg.on .pk-mi', MENU.el).filter(visible)[0];
            if (f) { e.preventDefault(); f.focus(); }
            return;
        } else if (e.key === 'ArrowLeft' && col.classList && col.classList.contains('pk-mega-body')) {
            var nb = $('.pk-mgnav.on', MENU.el);
            if (nb) { e.preventDefault(); nb.focus(); }
            return;
        } else { return; }
        if (items.length && j >= 0) { e.preventDefault(); items[j].focus(); }
    }
    // P: { button, groups: [{ id, label, icon, items: [item] }] (o funzione che li ritorna), sel (pkApp.sel) o
    //      count(), onRun(item, panel), label, texts }.
    // item: { id, label, icon, hint, danger, can (permesso dal server; false = spenta), why (motivo), need ('none' |
    //        'sel' | 'one' | 'selfilt' | numero), confirm (testo), href, target, frame (true | {width,height,title}), run(item, panel), title,
    //        desc (facoltativo, 2026-11-17: breve descrizione sotto il nome, anche a voce spenta; senza desc nulla cambia) }
    function actions(P) {
        ensure();
        P = P || {};
        var btn = pick(P.button);
        var A = {};
        function TX() {
            var d = {
                needSel: t('Seleziona prima le righe con le caselle.', 'Select the rows with the checkboxes first.'),
                needOne: t('Seleziona una sola riga.', 'Select one row only.'),
                needN: t('Seleziona esattamente {n} righe.', 'Select exactly {n} rows.'),
                noPerm: t('Non hai il permesso per questa azione.', 'You do not have the permission for this action.'),
                hintSel: t('selezionati', 'selected'),
                hintOne: t('uno selezionato', 'one selected'),
                hintSelFilt: t('sel. o filtrati', 'sel. or filtered'),
                hintN: t('{n} selezionati', '{n} selected'),
                empty: t('Nessuna azione disponibile.', 'No action available.')
            };
            Object.keys(P.texts || {}).forEach(function (k) { d[k] = P.texts[k]; });
            return d;
        }
        function count() {
            if (typeof P.count === 'function') { return P.count() || 0; }
            return P.sel && P.sel.size ? P.sel.size() : 0;
        }
        function state(it) {
            var x = TX(), n = count(), need = it.need || 'none', why = '', hint = it.hint || '';
            if (it.can === false) { why = it.why || x.noPerm; }
            else if (need === 'sel' && n < 1) { why = it.why || x.needSel; }
            else if (need === 'one' && n !== 1) { why = it.why || x.needOne; }
            else if (typeof need === 'number' && n !== need) { why = it.why || x.needN.replace('{n}', need); }
            if (!hint) {
                if (need === 'sel') { hint = x.hintSel; }
                else if (need === 'one') { hint = x.hintOne; }
                else if (need === 'selfilt') { hint = x.hintSelFilt; }
                else if (typeof need === 'number') { hint = x.hintN.replace('{n}', need); }
            }
            return { off: !!why, why: why, hint: hint };
        }
        function run(it) {
            var go = function () {
                if (it.href && it.frame) {
                    var fo = typeof it.frame === 'object' ? it.frame : {};
                    modal({ title: fo.title || it.label, url: it.href, width: fo.width || 1120, height: fo.height || 900, frameCss: fo.frameCss, onClose: fo.onClose });
                    return;
                }
                if (typeof it.run === 'function') { it.run(it, A); } else if (typeof P.onRun === 'function') { P.onRun(it, A); }
            };
            if (it.confirm) {
                confirmBox({ title: it.label, text: it.confirm, ok: it.label, danger: !!it.danger }).then(function (yes) { if (yes) { go(); } });
            } else {
                go();
            }
        }
        function itemEl(it) {
            var s = state(it);
            var inner = icon(it.icon, 16) + '<span class="pk-mi-t"><span class="pk-mi-l">' + esc(it.label) + '</span>'
                + (it.desc ? '<span class="pk-mi-d">' + esc(it.desc) + '</span>' : '')
                + (s.off ? '<span class="pk-mi-why">' + esc(s.why) + '</span>' : '') + '</span>'
                + (!s.off && s.hint ? '<span class="pk-mi-s">' + esc(s.hint) + '</span>' : '');
            var cls = 'pk-mi' + (s.off ? ' off' : '') + (it.danger ? ' danger' : '');
            var e;
            if (it.href && !s.off && !it.frame) {
                // link vero: Ctrl/clic centrale aprono una scheda; il pannello si chiude dopo il clic
                e = el('a', { class: cls, role: 'menuitem', href: it.href, target: it.target || null, rel: it.target ? 'noopener' : null, title: it.title || null }, inner);
                e.addEventListener('click', function () { setTimeout(menuClose, 0); });
            } else {
                e = el('button', { type: 'button', class: cls, role: 'menuitem', 'aria-disabled': s.off ? 'true' : null, title: s.off ? s.why : (it.title || null) }, inner);
                e.addEventListener('click', function (ev) {
                    ev.preventDefault();
                    if (s.off) { toast(s.why, 'info'); return; }   // spenta: il motivo anche da telefono (niente title)
                    menuClose();
                    if (btn && btn.focus) { btn.focus(); }
                    run(it);
                });
            }
            if (it.id) { e.setAttribute('data-act', it.id); }
            return e;
        }
        function groups() {
            var gs = typeof P.groups === 'function' ? P.groups() : (P.groups || []);
            return gs.map(function (g) {
                return { g: g, items: (g.items || []).filter(function (it) { return it && it.hidden !== true; }) };
            }).filter(function (x) { return x.items.length; });
        }
        function render() {
            if (!MENU || MENU.P !== P) { return; }
            var m = MENU.el, gs = groups(), sheet = sheetMode();
            m.innerHTML = '';
            MENU.sheet = sheet;
            m.className = 'pk-menu' + (sheet ? ' pk-sheet' : (gs.length > 1 ? ' pk-mega' : ''));
            MENU.bd.hidden = !sheet;
            if (!gs.length) { m.appendChild(el('div', { class: 'pk-mempty', text: TX().empty })); return; }
            var cur = Math.max(0, Math.min(MENU.group || 0, gs.length - 1));
            if (sheet) {
                // da telefono: dal basso, a fisarmonica (un gruppo aperto alla volta)
                gs.forEach(function (x, i) {
                    var sec = el('div', { class: 'pk-mg' + (i === cur ? ' open' : '') });
                    var hb = el('button', { type: 'button', class: 'pk-mh', 'aria-expanded': i === cur ? 'true' : 'false' },
                        icon(x.g.icon, 16) + '<span class="pk-mi-t">' + esc(x.g.label) + '</span>' + icon('chevron-down', 16, 'pk-mh-c'));
                    hb.addEventListener('click', function () {
                        var on = !sec.classList.contains('open');
                        $$('.pk-mg', m).forEach(function (s) { s.classList.remove('open'); $('.pk-mh', s).setAttribute('aria-expanded', 'false'); });
                        if (on) { sec.classList.add('open'); hb.setAttribute('aria-expanded', 'true'); MENU.group = i; }
                    });
                    sec.appendChild(hb);
                    x.items.forEach(function (it) { sec.appendChild(itemEl(it)); });
                    m.appendChild(sec);
                });
            } else if (gs.length === 1) {
                m.appendChild(el('div', { class: 'pk-mh', text: gs[0].g.label }));
                gs[0].items.forEach(function (it) { m.appendChild(itemEl(it)); });
            } else {
                // desktop: a sinistra i gruppi, a destra le voci del gruppo scelto (al passaggio, al clic o col fuoco)
                var nav = el('div', { class: 'pk-mega-nav' }), body = el('div', { class: 'pk-mega-body' });
                gs.forEach(function (x, i) {
                    var nb = el('button', { type: 'button', class: 'pk-mi pk-mgnav' + (i === cur ? ' on' : '') },
                        icon(x.g.icon, 16) + '<span class="pk-mi-t">' + esc(x.g.label) + '</span>' + icon('chevron', 14));
                    var sec = el('div', { class: 'pk-mg' + (i === cur ? ' on' : ''), role: 'group', 'aria-label': x.g.label });
                    sec.appendChild(el('div', { class: 'pk-mh', text: x.g.label }));
                    x.items.forEach(function (it) { sec.appendChild(itemEl(it)); });
                    var show = function () {
                        if (!MENU) { return; }
                        $$('.pk-mgnav', nav).forEach(function (b) { b.classList.remove('on'); });
                        $$('.pk-mg', body).forEach(function (s) { s.classList.remove('on'); });
                        nb.classList.add('on');
                        sec.classList.add('on');
                        MENU.group = i;
                    };
                    nb.addEventListener('mouseenter', show);
                    nb.addEventListener('click', show);
                    nb.addEventListener('focus', show);
                    nav.appendChild(nb);
                    body.appendChild(sec);
                });
                m.appendChild(nav);
                m.appendChild(body);
            }
        }
        function open() {
            if (MENU && MENU.P === P) { return A; }
            menuClose();
            var m = el('div', { class: 'pk-menu', role: 'menu', 'aria-label': P.label || t('Azioni', 'Actions') });
            var bd = el('div', { class: 'pk-sheet-bd' });
            bd.hidden = true;
            MENU = { el: m, bd: bd, btn: btn, P: P, group: P.group || 0, sheet: false, render: render, place: menuPlace };
            var h = host();
            h.appendChild(bd);
            h.appendChild(m);
            render();
            menuPlace();
            if (btn) { btn.setAttribute('aria-expanded', 'true'); }
            var f = $('.pk-mgnav.on', m) || $('.pk-mg.open .pk-mi:not(.off)', m) || $('.pk-mi:not(.off)', m) || $('.pk-mi, button.pk-mh', m);
            if (f) { f.focus(); }
            return A;
        }
        function isOpen() { return !!(MENU && MENU.P === P); }
        A.open = open;
        A.close = function () { if (isOpen()) { menuClose(); } };
        A.toggle = function () { if (isOpen()) { menuClose(); } else { open(); } return A; };
        A.isOpen = isOpen;
        A.refresh = function () { if (isOpen()) { render(); menuPlace(); } };
        A.set = function (gs) { P.groups = gs; A.refresh(); };
        A.button = btn;
        if (btn) {
            btn.classList.add('pk-actbtn');
            btn.setAttribute('aria-haspopup', 'true');
            btn.setAttribute('aria-expanded', 'false');
            btn.addEventListener('click', function (e) { e.preventDefault(); A.toggle(); });
        }
        if (P.sel && typeof P.sel.listen === 'function') { P.sel.listen(A.refresh); }   // voci spente o accese con la selezione
        return A;
    }

    /* --- elenco a blocchi keyset (Linee Guida, sezione 5) ---------------------------------------------------------------
       primo blocco scritto dal server; i successivi da url (GET) quando la sentinella si avvicina (IntersectionObserver);
       dopo autoMax blocchi da soli serve «Carica altre» (che fa ripartire il conteggio): scorrere per sbaglio non riempie
       la memoria. Il server risponde { ok:true, html, n, cursor, more }: cursor = chiave dell'ultima riga (keyset), mai
       un OFFSET. */
    // o: { url, target (tbody), params (oggetto o funzione), cursor, more, size (50), sizeParam ('size'; false = non si
    //      manda), autoMax (3), moreBox, moreText, note, noteText(n, more, res), empty, rowSel (':scope > [data-id]'),
    //      busyEl, scroller (null = finestra), margin (600), sel (pkApp.sel), onRows(res, mode, blocks), onError(e, mode) }
    function blocks(o) {
        ensure();
        o = o || {};
        var target = pick(o.target);
        if (!target || !o.url) { return null; }
        var B = { cursor: o.cursor === undefined || o.cursor === '' ? null : o.cursor, more: !!o.more, loading: false, mode: '',
            gen: 0, auto: 0, io: null, ioRoot: null, ctl: null, params: o.params || {}, dead: false, timer: 0 };
        if (B.cursor === null) { B.more = false; }
        var size = o.size || 50, autoMax = o.autoMax === undefined ? 3 : o.autoMax, margin = o.margin || 600;
        var rowSel = o.rowSel || ':scope > [data-id]';
        var box = pick(o.moreBox);
        if (!box) {
            box = el('div');
            var anchor = target.closest('.pk-tablewrap') || target.closest('table') || target;
            anchor.parentNode.insertBefore(box, anchor.nextSibling);
        }
        box.classList.add('pk-more');
        box.innerHTML = '';
        var spin = el('span', { class: 'pk-spin', 'aria-hidden': 'true' });
        var btn = el('button', { type: 'button', class: 'pk-link' });
        box.appendChild(spin);
        box.appendChild(btn);
        var note = pick(o.note), empty = pick(o.empty);
        var busyEl = pick(o.busyEl) || target.closest('.pk-tablewrap') || target;
        var X = {};

        function count() { return target.querySelectorAll(rowSel).length; }
        // il bottone con il fuoco della tastiera (Tab): niente blocchi da soli, li chiede Invio
        function kbFocus() {
            if (doc.activeElement !== btn) { return false; }
            try { return btn.matches(':focus-visible'); } catch (e) { return true; }
        }
        // «Carica altre» sparisce (finiti i blocchi) mentre ha il fuoco: il fuoco va alla prima riga arrivata, non al body
        function keepFocus() {
            var rs = target.querySelectorAll(rowSel), r = rs[B.before] || rs[rs.length - 1];
            var f = r ? r.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]') : null;
            if (!f) {
                f = target.closest('table') || target;
                if (!f.hasAttribute('tabindex')) { f.setAttribute('tabindex', '-1'); }
            }
            try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
        }
        function paint() {
            var more = B.loading && B.mode === 'more';
            var had = doc.activeElement === btn;
            box.hidden = !(B.more || more);
            box.classList.toggle('pk-loading', more);
            spin.hidden = !more;
            // mai disabled: un bottone disabilitato perde il fuoco; occupato = aria-disabled, load() ignora il clic
            btn.setAttribute('aria-disabled', B.loading ? 'true' : 'false');
            box.setAttribute('aria-busy', B.loading ? 'true' : 'false');
            btn.textContent = more ? t('Caricamento…', 'Loading…') : (o.moreText || t('Carica altre', 'Load more'));
            if (busyEl) { busyEl.classList.toggle('pk-busy', B.loading && B.mode === 'reload'); }
            if (had && box.hidden) { keepFocus(); }
        }
        function defNote(n) {
            return (n === 1 ? t('1 riga caricata', '1 row loaded') : nf(n) + ' ' + t('righe caricate', 'rows loaded'))
                + (B.more ? ' · ' + t('ce ne sono altre', 'there are more') : '');
        }
        function after(res, mode) {
            var n = count();
            if (empty) { empty.hidden = n > 0; }
            if (note) { note.textContent = typeof o.noteText === 'function' ? o.noteText(n, B.more, res) : defNote(n); }
            if (o.sel && typeof o.sel.paint === 'function') { o.sel.paint(); }
            // solo per le righe arrivate dall'API (res = null se la ricarica e' fallita: elenco vuoto)
            if ((mode === 'more' || mode === 'reload') && typeof o.onRows === 'function') { try { o.onRows(res, mode, X); } catch (e) { later(e); } }
        }
        // filtri nuovi: se si era scesi oltre l'inizio dell'elenco, si torna al suo inizio (come plank/invoices-v2); con la
        // barra degli strumenti fissa (.pk-fixbar, .pk-fixtabs di plank_list) l'inizio va sotto di lei, non sotto la barra
        function toTop() {
            var top = (target.closest('.pk-tablewrap') || target.closest('table') || target).getBoundingClientRect().top;
            var rt = B.ioRoot && doc.contains(B.ioRoot) ? B.ioRoot : null;
            var fix = 0;
            $$('.pk-fixbar, .pk-fixtabs', host()).forEach(function (f) {
                if (f.offsetHeight && getComputedStyle(f).position === 'sticky') { fix += f.getBoundingClientRect().height; }
            });
            if (rt) {
                // la barra ferma sta sotto lo spazio in cima (padding) di quello che scorre
                var pad = fix ? parseFloat(getComputedStyle(rt).paddingTop) || 0 : 0;
                var tt = top - rt.getBoundingClientRect().top + rt.scrollTop - (fix ? fix + pad : 8);
                if (rt.scrollTop > tt) { rt.scrollTop = Math.max(0, tt); }
            } else {
                var wt = top + window.pageYOffset - (fix || 8);
                if (window.pageYOffset > wt) { window.scrollTo(0, Math.max(0, wt)); }
            }
        }
        function load(mode, ro) {
            if (B.dead) { return Promise.resolve(false); }
            if (mode === 'more' && (B.loading || !B.more)) { return Promise.resolve(false); }
            if (mode === 'reload') {
                B.gen++;
                B.auto = 0;
                if (B.ctl) { try { B.ctl.abort(); } catch (e) { /* niente */ } }
            }
            var gen = B.gen;
            var ctl = window.AbortController ? new AbortController() : null;
            B.ctl = ctl;
            B.loading = true;
            B.mode = mode;
            B.before = mode === 'more' ? count() : 0;
            paint();
            var p = {}, src = typeof B.params === 'function' ? B.params() : B.params;
            Object.keys(src || {}).forEach(function (k) { p[k] = src[k]; });
            if (mode === 'more') { p.cursor = B.cursor; }
            if (o.sizeParam !== false) { p[o.sizeParam || 'size'] = size; }
            return api.get(o.url, p, { signal: ctl ? ctl.signal : undefined, quiet: true }).then(function (res) {
                if (gen !== B.gen || B.dead) { return false; }
                if (mode === 'reload') { target.innerHTML = res.html || ''; } else { target.insertAdjacentHTML('beforeend', res.html || ''); }
                B.cursor = res.cursor === undefined || res.cursor === '' ? null : res.cursor;
                B.more = !!res.more && B.cursor !== null;
                if (mode === 'reload' && !(ro && ro.keepScroll)) { toTop(); }
                after(res, mode);
                return true;
            }, function (e) {
                if (gen !== B.gen || B.dead || e.aborted) { return false; }
                if (mode === 'reload') {
                    target.innerHTML = '';
                    B.more = false;
                    B.cursor = null;
                    after(null, mode);
                } else {
                    B.auto = autoMax;   // dopo un errore niente blocchi da soli: «Carica altre» per riprovare
                }
                if (typeof o.onError === 'function') { try { o.onError(e, mode, X); } catch (x) { later(x); } } else { fail(e); }
                return false;
            }).then(function (r) {
                if (gen === B.gen && !B.dead) {
                    B.loading = false;
                    B.mode = '';
                    paint();
                    if (r) { requestAnimationFrame(check); }
                }
                return r;
            });
        }
        function autoMore() {
            if (B.dead || !B.more || B.loading || B.auto >= autoMax || kbFocus()) { return; }
            B.auto++;
            load('more');
        }
        // la sentinella e' gia' in vista dopo un blocco corto: l'IntersectionObserver non lo ridice
        function check() {
            if (B.dead || !B.more || B.loading || B.auto >= autoMax || box.hidden) { return; }
            var r = box.getBoundingClientRect();
            if (!r.width && !r.height) { return; }
            var rr = B.ioRoot && doc.contains(B.ioRoot) ? B.ioRoot.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
            if (r.top < rr.bottom + margin && r.bottom > rr.top) { autoMore(); }
        }
        // il contenitore che scorre: con html.pk-scroll (plank_list.js, da 768px) e' .pk-listpage, sotto la finestra
        function scrollRoot() {
            if (o.scroller !== undefined) { return o.scroller ? pick(o.scroller) : null; }
            for (var e = box.parentElement; e && e !== doc.body && e !== root; e = e.parentElement) {
                if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) { return e; }
            }
            return null;
        }
        function setup() {
            B.timer = 0;
            if (B.io) { B.io.disconnect(); B.io = null; }
            B.ioRoot = scrollRoot();
            if (B.dead || !('IntersectionObserver' in window)) { return; }
            B.io = new IntersectionObserver(function (en) {
                en.forEach(function (x) { if (x.isIntersecting) { autoMore(); } });
            }, { root: B.ioRoot, rootMargin: '0px 0px ' + margin + 'px 0px' });
            B.io.observe(box);
        }
        function setupSoon() { if (!B.timer && !B.dead) { B.timer = setTimeout(function () { setup(); check(); }, 150); } }
        function onScroll() { if (!B.io) { requestAnimationFrame(check); } }   // senza IntersectionObserver
        var mo = window.MutationObserver ? new MutationObserver(setupSoon) : null;
        if (mo) { mo.observe(root, { attributes: true, attributeFilter: ['class'] }); }   // pk-scroll acceso o spento
        window.addEventListener('resize', setupSoon);
        doc.addEventListener('scroll', onScroll, { capture: true, passive: true });
        btn.addEventListener('click', function () { B.auto = 0; load('more'); });

        // reload(params?, { keepScroll }): dal primo blocco; params nuovi (oggetto o funzione) restano per i blocchi dopo
        X.reload = function (params, ro) { if (params !== undefined && params !== null) { B.params = params; } return load('reload', ro); };
        X.more = function () { B.auto = 0; return load('more'); };
        X.refresh = setupSoon;   // il contenitore che scorre e' cambiato (es. il riquadro di ripiego della tabella)
        X.count = count;
        X.state = function () { return { cursor: B.cursor, more: B.more, loading: B.loading, auto: B.auto, autoMax: autoMax }; };
        X.set = function (s) {   // stato scritto dal server senza passare da qui (es. dopo un'azione che ricarica la pagina)
            s = s || {};
            if (s.cursor !== undefined) { B.cursor = s.cursor === '' ? null : s.cursor; }
            if (s.more !== undefined) { B.more = !!s.more && B.cursor !== null; }
            paint();
            after(null, 'set');
            requestAnimationFrame(check);
        };
        X.destroy = function () {
            B.dead = true;
            B.gen++;
            if (B.ctl) { try { B.ctl.abort(); } catch (e) { /* niente */ } }
            if (B.io) { B.io.disconnect(); B.io = null; }
            if (mo) { mo.disconnect(); }
            clearTimeout(B.timer);
            window.removeEventListener('resize', setupSoon);
            doc.removeEventListener('scroll', onScroll, { capture: true });
            box.hidden = true;
        };
        paint();
        if (note || empty) { after(null, 'init'); }
        setup();
        requestAnimationFrame(check);
        return X;
    }

    /* --- selezione fra i blocchi e riga della selezione (Linee Guida, sezione 6) ------------------------------------- */
    // o: { container (tbody), rowSel ('tr[data-id]'), checkbox ('input.pk-selbox'), idAttr ('data-id'), all (casella di
    //      testa), bar (.pk-selbar), text (.pk-selbar-t), table (la table.pk-sticky: intestazione ferma sotto la riga),
    //      label(n, map), data(tr) (valore tenuto per ogni id), onChange(sel) }
    function sel(o) {
        ensure();
        o = o || {};
        var S = new Map(), last = null, fns = [];
        var cont = pick(o.container), bar = pick(o.bar), all = pick(o.all), table = pick(o.table);
        var txt = pick(o.text) || (bar ? $('.pk-selbar-t', bar) : null);
        var rowSel = o.rowSel || 'tr[data-id]', boxSel = o.checkbox || 'input.pk-selbox', idAttr = o.idAttr || 'data-id';
        var X = {};
        if (typeof o.onChange === 'function') { fns.push(o.onChange); }
        function rows() { return cont ? $$(rowSel, cont) : []; }
        function rowOf(cb) { var r = cb.closest(rowSel); return r && cont && cont.contains(r) ? r : null; }
        function mark(tr, on) {
            tr.classList.toggle('pk-on', on);
            var cb = $(boxSel, tr);
            if (cb) { cb.checked = on; }
        }
        function setRow(tr, on) {
            var id = tr.getAttribute(idAttr);
            if (!id) { return; }
            if (on) { S.set(id, typeof o.data === 'function' ? o.data(tr) : true); } else { S.delete(id); }
            mark(tr, on);
        }
        function paint() {
            var rs = rows(), nOn = 0;
            rs.forEach(function (r) {
                var on = S.has(r.getAttribute(idAttr));
                mark(r, on);
                if (on) { nOn++; }
            });
            if (all) {
                all.checked = rs.length > 0 && nOn === rs.length;
                all.indeterminate = nOn > 0 && nOn < rs.length;
            }
            var n = S.size;
            if (bar) { bar.hidden = n === 0; }
            if (txt) { txt.textContent = typeof o.label === 'function' ? o.label(n, S) : t('Selezionati: ', 'Selected: ') + nf(n); }
            if (table) {
                // la riga resta ferma in alto scorrendo: l'intestazione della tabella si ferma sotto di lei. Dentro la barra
                // degli strumenti fissa (.pk-fixbar, 2026-11-22) ci pensa plank_list.js: --pk-fixh conta gia' la riga
                var fx = !!(bar && bar.closest && bar.closest('.pk-fixbar'));
                table.classList.toggle('pk-stickbar', n > 0 && !!bar && !fx);
                table.style.setProperty('--pk-stick', n && bar && !fx ? (bar.offsetHeight + 6) + 'px' : '0px');
            }
            fns.forEach(function (fn) { try { fn(X); } catch (e) { later(e); } });
        }
        if (cont) {
            cont.addEventListener('click', function (e) {
                var cb = e.target && e.target.closest ? e.target.closest(boxSel) : null;
                var tr = cb ? rowOf(cb) : null;
                if (!tr) { return; }
                var boxes = $$(boxSel, cont).filter(function (b) { return !!rowOf(b); });
                if (e.shiftKey && last && boxes.indexOf(last) >= 0) {
                    var a = boxes.indexOf(last), b = boxes.indexOf(cb);
                    for (var i = Math.min(a, b); i <= Math.max(a, b); i++) { setRow(rowOf(boxes[i]), cb.checked); }
                } else {
                    setRow(tr, cb.checked);
                }
                last = cb;
                paint();
            });
        }
        if (all) { all.addEventListener('change', function () { rows().forEach(function (r) { setRow(r, all.checked); }); paint(); }); }
        if (bar) {
            bar.addEventListener('click', function (e) {
                var b = e.target && e.target.closest ? e.target.closest('[data-pk-sel]') : null;
                if (!b) { return; }
                e.preventDefault();
                if (b.getAttribute('data-pk-sel') === 'none') { X.clear(); } else { X.selectLoaded(); }
            });
        }
        X.ids = function () { var a = []; S.forEach(function (v, k) { a.push(k); }); return a; };
        X.size = function () { return S.size; };
        X.has = function (id) { return S.has(String(id)); };
        X.get = function (id) { return S.get(String(id)); };
        X.set = function (id, on, data) {
            id = String(id);
            var q = '[' + idAttr + '="' + (window.CSS && CSS.escape ? CSS.escape(id) : id.replace(/"/g, '\\"')) + '"]';
            var tr = cont ? cont.querySelector(q) : null;
            if (tr) { setRow(tr, !!on); } else if (on) { S.set(id, data === undefined ? true : data); } else { S.delete(id); }
            if (tr && on && data !== undefined) { S.set(id, data); }
            paint();
        };
        X.clear = function () { S.clear(); last = null; paint(); };
        X.selectLoaded = function () { rows().forEach(function (r) { setRow(r, true); }); paint(); };
        X.paint = paint;
        X.listen = function (fn) { if (typeof fn === 'function') { fns.push(fn); } };
        X.map = S;
        paint();
        return X;
    }

    /* --- eventi comuni: Esc, fuoco dentro la modale, clic fuori, scorrimento ------------------------------------------ */
    var downOn = null;
    doc.addEventListener('pointerdown', function (e) { downOn = e.target; }, true);
    doc.addEventListener('click', function (e) {
        var c = e.target && e.target.closest ? e.target.closest('[data-pk-close]') : null;
        if (c) {
            for (var i = LAYERS.length - 1; i >= 0; i--) {
                if (LAYERS[i].el.contains(c)) { modalClose(LAYERS[i], 'user'); return; }
            }
        }
        var top = LAYERS[LAYERS.length - 1];
        // clic sul velo (premuto e rilasciato li', non una selezione di testo finita fuori)
        if (top && e.target === top.el && downOn === top.el && !top.noOutside) { modalClose(top, 'user'); return; }
        if (MENU && !MENU.el.contains(e.target) && !(MENU.btn && MENU.btn.contains(e.target))) { menuClose(); }
    });
    doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === 'Esc') {
            if (MENU) {
                var b = MENU.btn;
                menuClose();
                if (b && b.focus) { b.focus(); }
                e.preventDefault();
                return;
            }
            var top = LAYERS[LAYERS.length - 1];
            if (top && !top.noEsc) { e.preventDefault(); modalClose(top, 'user'); }
            return;
        }
        if (e.key === 'Tab') {
            if (MENU && MENU.el.contains(doc.activeElement) && !MENU.sheet) { menuClose(); return; }
            var L = LAYERS[LAYERS.length - 1];
            if (!L) { return; }
            var f = focusables(L.box);
            if (!f.length) { e.preventDefault(); L.box.focus(); return; }
            var a = doc.activeElement, first = f[0], lastF = f[f.length - 1];
            if (!L.box.contains(a)) { e.preventDefault(); (e.shiftKey ? lastF : first).focus(); }
            else if (e.shiftKey && a === first) { e.preventDefault(); lastF.focus(); }
            else if (!e.shiftKey && a === lastF) { e.preventDefault(); first.focus(); }
            return;
        }
        if (MENU) { menuKeys(e); }
    });
    // il fuoco che esce dalla modale (es. dall'ultimo campo dell'iframe) torna dentro
    doc.addEventListener('focusin', function (e) {
        var L = LAYERS[LAYERS.length - 1];
        if (!L || L.box.contains(e.target) || (TO.el && TO.el.contains(e.target))) { return; }
        var f = focusables(L.box);
        (f[0] || L.box).focus();
    });
    doc.addEventListener('scroll', function (e) {
        if (MENU && !MENU.sheet && !(e.target && e.target.nodeType === 1 && MENU.el.contains(e.target))) { menuClose(); }
    }, { capture: true, passive: true });
    window.addEventListener('resize', function () {
        if (MENU) { menuPlace(); }
        // finestre spostate che non ci stanno piu': rientrano (una volta per fotogramma)
        if (LAYERS.length && !fitFrame) { fitFrame = window.requestAnimationFrame ? window.requestAnimationFrame(mFitAll) : setTimeout(mFitAll, 16); }
    });

    /* --- invio di un file con l'avanzamento vero (Linee Guida, sezione 6, «Invio di un file con l'avanzamento vero»; nato
       in plank/customers-v2, approvato da Dario il 2026-11-27) -----------------------------------------------------------
       pkApp.upload(url, data, o) -> { done: Promise<json>, abort() }. POST di data (FormData; il token lo aggiunge lui)
       SENZA velo che blocca la pagina; la barra va nel contenitore o.box (lo riempie con .pk-up: testo a sinistra, tempo a
       destra, barra 8px #f4f4f7 che si riempie in magenta). Fino a o.send % (70) i byte inviati, «X MB di Y MB · circa
       N s»; poi la lavorazione sul server, di cui non arrivano notizie: la barra va avanti con il tempo stimato (o.readMs,
       oppure o.size / o.readMbps MB/s, di base 8) senza arrivare in fondo, e va al 100% con la risposta (ok: resta a 100%
       e il modulo va avanti; errore o abort(): il contenitore si nasconde). o.max (byte): oltre, rifiuta prima di inviare.
       o: { box, size, max, readMs, readMbps, send, texts: { send, read, done } }.
       Errori come pkApp.api (e.login, e.aborted, e.network, e.status, e.tooBig): .catch(pkApp.fail); abort() dice
       «Invio interrotto.». */
    function mbTxt(n) { return (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', isIt() ? ',' : '.') + ' MB'; }
    function upload(url, data, o) {
        ensure();
        o = o || {};
        var box = pick(o.box), tx = o.texts || {}, size = Number(o.size) || 0;
        var SEND = o.send > 0 && o.send < 100 ? o.send : 70;
        var readMs = o.readMs > 0 ? o.readMs : Math.max(700, size / ((o.readMbps > 0 ? o.readMbps : 8) * 1048576) * 1000);
        var xhr = null, timer = 0, tr = 0, t0 = Date.now(), bar = null, lt = null, rt = null;
        var txSend = tx.send || t('Invio dei dati…', 'Sending the data…'), txRead = tx.read || t('Lavoro i dati…', 'Processing the data…');
        if (box) {
            box.innerHTML = '<div class="pk-up"><div class="pk-up-t"><span class="pk-up-l"></span><span class="pk-up-r"></span></div>'
                + '<div class="pk-up-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div></div>';
            bar = $('.pk-up-bar > span', box); lt = $('.pk-up-l', box); rt = $('.pk-up-r', box);
            box.hidden = false;
        }
        function set(p, l, r) {
            if (!bar) { return; }
            p = Math.max(0, Math.min(100, p));
            bar.style.width = p.toFixed(1) + '%';
            bar.parentNode.setAttribute('aria-valuenow', String(Math.round(p)));
            lt.textContent = l;
            rt.textContent = r || '';
        }
        function hide() { clearInterval(timer); if (box) { box.hidden = true; box.innerHTML = ''; } }
        var out = {};
        out.done = new Promise(function (resolve, reject) {
            function failWith(msg, flags) {
                hide();
                var e = new Error(msg);
                Object.keys(flags || {}).forEach(function (k) { e[k] = flags[k]; });
                e.shown = false;
                if (e.login) { showLogin(msg && msg.indexOf(' ') > 0 ? msg : ''); e.shown = true; }
                else if (e.aborted) { toast(t('Invio interrotto.', 'Upload stopped.'), 'info'); e.shown = true; }
                reject(e);
            }
            if (o.max > 0 && size > o.max) {
                failWith(t('Il file è di ' + mbTxt(size) + ': il massimo è ' + mbTxt(o.max) + '.', 'The file is ' + mbTxt(size) + ': the maximum is ' + mbTxt(o.max) + '.'), { tooBig: true });
                return;
            }
            function reading() {
                if (tr) { return; }
                tr = Date.now();
                var tick = function () {
                    var gone = Date.now() - tr, f = 1 - Math.exp(-2.3 * gone / readMs);   // al tempo stimato ~90% del tratto
                    var left = Math.ceil((readMs - gone) / 1000);
                    set(SEND + (99 - SEND) * f, txRead, left > 0 ? t('circa ', 'about ') + left + ' s' : t('ancora qualche secondo', 'a few more seconds'));
                };
                tick();
                timer = setInterval(tick, 200);
            }
            set(0, txSend, size ? mbTxt(size) : '');
            if (window.FormData && data instanceof FormData && !data.has('csrf')) { data.append('csrf', C.csrf); }
            xhr = new XMLHttpRequest();
            xhr.open('POST', url);
            xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
            xhr.setRequestHeader('Accept', 'application/json');
            xhr.setRequestHeader('X-CSRF-Token', C.csrf);
            xhr.upload.onprogress = function (e) {
                if (!e.lengthComputable || tr) { return; }
                var s = (Date.now() - t0) / 1000, left = e.loaded && s > 0.5 ? Math.ceil((e.total - e.loaded) / (e.loaded / s)) : 0;
                set(SEND * e.loaded / e.total, txSend, mbTxt(e.loaded) + t(' di ', ' of ') + mbTxt(e.total) + (left > 0 ? ' · ' + t('circa ', 'about ') + left + ' s' : ''));
            };
            xhr.upload.onload = reading;
            xhr.onload = function () {
                var j = null;
                try { j = JSON.parse(xhr.responseText); } catch (e) { j = null; }
                if (xhr.status === 401 || (j && j.login)) { failWith(j && j.error ? j.error : '', { login: true, status: xhr.status }); return; }
                if (!j || !j.ok) {
                    failWith(j && j.error ? j.error : (xhr.status >= 500 ? t('Errore del server (HTTP ', 'Server error (HTTP ') + xhr.status + t('): riprova tra poco.', '): try again shortly.')
                        : t('Risposta non valida dal server: ricarica la pagina e riprova.', 'Invalid answer from the server: reload the page and try again.')), { status: xhr.status, res: j });
                    return;
                }
                clearInterval(timer);
                set(100, tx.done || t('Fatto', 'Done'), '');
                resolve(j);
            };
            xhr.onerror = function () { failWith(t('Connessione non riuscita: controlla la rete e riprova.', 'Connection failed: check the network and try again.'), { network: true }); };
            xhr.onabort = function () { failWith('aborted', { aborted: true }); };
            xhr.send(data);
        });
        out.abort = function () { if (xhr && xhr.readyState !== 4) { xhr.abort(); } };
        return out;
    }

    /* --- separatore del CSV a scelta (Linee Guida, sezione 6, «Separatore del CSV a scelta»; nato in plank/customers-v2,
       approvato da Dario il 2026-11-27) ------------------------------------------------------------------------------
       Nel dialogo di Esporta, solo per il CSV. Di base il separatore della pagina vecchia di quell'elenco (per i clienti
       's' = §). Codici: s §, semi ;, comma ,, pipe |, tab tabulazione; il server li traduce con plank_list_csv_sep()
       (/header/plank_list.php), mai un carattere preso dal browser.
         pkApp.csvSeps()            [[codice, etichetta]] nell'ordine del dialogo
         pkApp.csvSepField(def)     campo per i dialoghi dei moduli: { name: 'sep', type: 'radio', label, value, options }
         pkApp.csvSepEl(def, name)  lo stesso come elemento: fieldset .pk-csvsep con i radio name="sep" (scelte a pillola) */
    var CSV_SEPS = ['s', 'semi', 'comma', 'pipe', 'tab'];
    function csvSeps() { return [['s', '§'], ['semi', ';'], ['comma', ','], ['pipe', '|'], ['tab', t('tabulazione', 'tab')]]; }
    function csvSepDef(def) { return CSV_SEPS.indexOf(def) >= 0 ? def : 'semi'; }
    function csvSepField(def) { return { name: 'sep', type: 'radio', label: t('Separatore', 'Separator'), value: csvSepDef(def), options: csvSeps() }; }
    function csvSepEl(def, name) {
        var v = csvSepDef(def), n = name || 'sep';
        var fs = el('fieldset', { class: 'pk-csvsep' }, '<legend>' + esc(t('Separatore', 'Separator')) + '</legend>');
        csvSeps().forEach(function (o) {
            fs.appendChild(el('label', { class: 'pk-csvsep-o' }, '<input type="radio" name="' + esc(n) + '" value="' + esc(o[0]) + '"' + (o[0] === v ? ' checked' : '')
                + '><span>' + esc(o[1]) + '</span>'));
        });
        return fs;
    }

    window.pkApp = {
        version: '1.2 (2026-11-27)',
        init: init,
        api: api,
        toast: toast,
        hideToast: hideToast,
        busy: busy,
        fail: fail,
        login: showLogin,
        confirmBox: confirmBox,
        modal: modal,
        actions: actions,
        blocks: blocks,
        sel: sel,
        zf: zf,
        host: host,
        token: function () { ensure(); return C.csrf; },
        t: t,
        esc: esc,
        el: el,
        icon: icon,
        nf: nf,
        upload: upload,
        csvSeps: csvSeps,
        csvSepField: csvSepField,
        csvSepEl: csvSepEl
    };
    if (doc.getElementById('pk-app-boot')) { init(); }
})();
