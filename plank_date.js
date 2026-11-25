/* ===========================================================================
 * /header/plank_date.js — campi data gg/mm/aaaa e mese mm/aaaa al posto di
 * type="date"/"month", che seguono la lingua del browser (Chrome inglese = mm/dd/yyyy).
 * Markup: <input class="form-control pk-date" type="text" name="..." value="gg/mm/aaaa">
 *         (mese: class="form-control pk-month", valore mm/aaaa). Lato server convertire
 *         in ISO (vedi pk_date_parse in portman/deal_pce/lib/plank_page.php).
 * Caricato da plank_header_close(); window.pkDateInit(root) per campi aggiunti dopo.
 *  - mentre si digita le "/" si inseriscono da sole (01082026 -> 01/08/2026);
 *  - l'icona calendario apre il selettore nativo (input nascosto + showPicker);
 *  - una data inesistente (31/02) rende il campo non valido: il form non parte.
 * Scegliere dal calendario scatena "change" sul campo, come una digitazione.
 * Testi in italiano o in inglese come la pagina: <html lang> di plank_header_open() (plank_header_is_ita()),
 * poi window.__plankLang della navbar; il formato resta gg/mm/aaaa in entrambe le lingue.
 * ======================================================================== */
(function () {
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    // lingua della pagina, come pkApp (plank_app.js): it se lang comincia per "it" (o se non c'e' nessuna lingua)
    function isIt() {
        var l = document.documentElement.getAttribute('lang') || window.__plankLang || 'it';
        return String(l).toLowerCase().indexOf('it') === 0;
    }
    function t(it, en) { return isIt() ? it : en; }

    // "gg/mm/aaaa" -> "aaaa-mm-gg" | "" (vuoto) | null (non valida)
    function toIso(v) {
        v = (v || '').trim();
        if (v === '') return '';
        var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v);
        if (!m) return null;
        var d = +m[1], mo = +m[2], y = +m[3], dt = new Date(y, mo - 1, d);
        if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
        return y + '-' + pad(mo) + '-' + pad(d);
    }
    function monthToIso(v) {
        v = (v || '').trim();
        if (v === '') return '';
        var m = /^(\d{1,2})\/(\d{4})$/.exec(v);
        if (!m || +m[1] < 1 || +m[1] > 12) return null;
        return m[2] + '-' + pad(+m[1]);
    }

    // inserisce le "/" dopo giorno e mese (o dopo il mese nel campo mese)
    function autoSlash(inp, isMonth) {
        inp.addEventListener('input', function (e) {
            if (e.inputType && e.inputType.indexOf('delete') === 0) return;   // cancellando non si aggiunge nulla
            var v = inp.value;
            if (isMonth) { if (/^\d{2}$/.test(v)) inp.value = v + '/'; else if (/^\d{3,6}$/.test(v)) inp.value = v.slice(0, 2) + '/' + v.slice(2); }
            else {
                if (/^\d{2}$/.test(v) || /^\d{1,2}\/\d{2}$/.test(v)) inp.value = v + '/';
                else if (/^\d{8}$/.test(v)) inp.value = v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4);
            }
        });
    }

    function enhance(inp) {
        if (inp.dataset.pkDate) return;
        var isMonth = inp.classList.contains('pk-month');
        inp.dataset.pkDate = '1';
        autoSlash(inp, isMonth);

        var check = function () {
            var ok = (isMonth ? monthToIso(inp.value) : toIso(inp.value)) !== null;
            inp.setCustomValidity(ok ? '' : (isMonth ? t('Mese non valido: usa mm/aaaa', 'Invalid month: use mm/yyyy')
                : t('Data non valida: usa gg/mm/aaaa', 'Invalid date: use dd/mm/yyyy')));
        };
        inp.addEventListener('input', check);
        inp.addEventListener('change', check);
        check();

        // calendario: input nativo nascosto sotto l'icona
        var wrap = document.createElement('span');
        wrap.className = 'pk-date-wrap';
        inp.parentNode.insertBefore(wrap, inp);
        wrap.appendChild(inp);

        var pick = document.createElement('input');
        pick.type = isMonth ? 'month' : 'date';
        pick.className = 'pk-date-native';
        pick.tabIndex = -1;
        pick.setAttribute('aria-hidden', 'true');
        wrap.appendChild(pick);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pk-date-btn';
        btn.title = t('Apri calendario', 'Open calendar');
        btn.setAttribute('aria-label', btn.title);
        // icona a linea "calendar" di plank_icons.php (prima era fa fa-calendar di Font Awesome)
        btn.innerHTML = '<svg class="pk-i pk-i-calendar" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
            + ' stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
            + '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M16 3v4M8 3v4M3.5 10h17"/></svg>';
        wrap.appendChild(btn);

        btn.addEventListener('click', function () {
            var iso = isMonth ? monthToIso(inp.value) : toIso(inp.value);
            pick.value = iso || '';
            if (pick.showPicker) { try { pick.showPicker(); return; } catch (e) { /* fallback sotto */ } }
            pick.focus(); pick.click();
        });
        pick.addEventListener('change', function () {
            if (!pick.value) return;
            var p = pick.value.split('-');
            inp.value = isMonth ? p[1] + '/' + p[0] : p[2] + '/' + p[1] + '/' + p[0];
            check();
            inp.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }

    function init(root) {
        (root || document).querySelectorAll('input.pk-date, input.pk-month').forEach(enhance);
    }
    window.pkDateInit = init;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
    else init();
})();
