/* ===========================================================================
 * /header/plank_navbar.js — comportamento della navbar legacy fuori dalle pagine generate.
 * Porting minimo del Dropdown di RunnerAll.js (che qui non c'e'): toggle sul
 * genitore della voce + clearMenus sul click fuori, Esc, hamburger mobile.
 * Le voci del menu le popola /plank/Start/Menu/plank_menu_navbar.js.
 * Origine: portman/deal_pce/lib/plank_navbar.php (script inline).
 * ======================================================================== */
(function () {
  if (window.__plankHeaderNavbar) return;
  window.__plankHeaderNavbar = true;

  var NAV = 'nav[data-location="supertop"]';
  var TOGGLES = '[data-toggle="nested-dropdown"], [data-toggle="dropdown"]';

  function parentOf(el) {
    return el.closest('li') || el.closest('.dropdown') || el.parentElement;
  }
  function close(p) {
    p.classList.remove('open');
    var t = p.querySelector(':scope > ' + TOGGLES);
    if (t) t.setAttribute('aria-expanded', 'false');
  }
  // chiude tutti i menu aperti tranne gli antenati di `keep` (come clearMenus)
  function clearMenus(keep) {
    document.querySelectorAll(NAV + ' .open').forEach(function (p) {
      if (keep && (p === keep || p.contains(keep))) return;
      close(p);
    });
  }

  document.addEventListener('click', function (e) {
    var nav = e.target.closest ? e.target.closest(NAV) : null;
    if (!nav) { clearMenus(null); return; }

    var t = e.target.closest(TOGGLES);
    if (!t) return;
    e.preventDefault();
    // loadfirst.js porta anche il Dropdown di Bootstrap (delegato su document per
    // [data-toggle="dropdown"]): senza fermare il click lo riceverebbe dopo di noi,
    // troverebbe il menu gia' aperto e lo richiuderebbe subito (menu utente "morto").
    // I nested-dropdown del menu non li gestisce Bootstrap: li si lascia propagare
    // per gli handler di plank_menu_navbar.js sui loro elementi interni.
    if (t.getAttribute('data-toggle') === 'dropdown') e.stopPropagation();
    var p = parentOf(t);
    var isOpen = p.classList.contains('open');
    clearMenus(p);
    if (isOpen) { close(p); }
    else { p.classList.add('open'); t.setAttribute('aria-expanded', 'true'); }
  }, true);

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') clearMenus(null); });

  // hamburger: come data-runner-toggle="collapse" del runner (toggleMobileCollapse)
  function initBurger() {
    var burger = document.querySelector(NAV + ' .navbar-toggle');
    if (!burger) return;
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      burger.classList.toggle('collapsed');
      // menu aperto: lo usa plank_navbar.css per mostrare anche il logo dell'azienda (#logoazienda)
      var nav = burger.closest(NAV);
      if (nav) nav.classList.toggle('pk-nav-open', !burger.classList.contains('collapsed'));
      document.querySelectorAll(NAV + ' [data-mobile-controlled]').forEach(function (el) {
        if (el.hasAttribute('data-mobile-hidden')) el.removeAttribute('data-mobile-hidden');
        else el.setAttribute('data-mobile-hidden', '');
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBurger);
  else initBurger();
})();
