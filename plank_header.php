<?php
/*
 * /header/plank_header.php — guscio Plank comune per le pagine STANDALONE.
 * ---------------------------------------------------------------------------
 * Una pagina scritta a mano (fuori dal generatore PHPRunner) ottiene qui la
 * stessa "cornice" delle pagine generate della sua area:
 *   - navbar legacy 1:1 (markup del blocco supertop di templates/_global_menu.htm,
 *     CSS del tema dell'AREA, voci popolate da /plank/Start/Menu/plank_menu_navbar.js);
 *   - footer centralizzato /footer/footer.php (bottoni flottanti, chat, notifiche,
 *     mappa-menu ⛬ inline, FAQ...), incluso come fanno le aree legacy;
 *   - stile comune dei contenuti (plank_page.css: card, KPI, bottoni, griglie...);
 *   - avvisi generali di Plank (comm.plank_notifichegeneriche, pagina "Notifiche generiche") sotto la
 *     navbar, a ogni caricamento di pagina (chiuso con la X torna dopo 10 minuti), nello stile dei
 *     messaggi di errore (plank_header_avvisi()).
 *
 * Nato dal modulo portman/deal_pce (lib/plank_navbar.php, plank_footer.php):
 * qui e' reso indipendente dall'area e dalla profondita' della cartella, cosi'
 * ogni nuova area punta agli stessi file invece di copiarli.
 *
 * REQUISITO: il dbcommon.php dell'area (sessione condivisa, classe Security)
 * deve essere GIA' incluso. L'area (web-root del progetto PHPRunner: styles/,
 * include/loadfirst.js, images/, menu.php, userinfo.php) viene ricavata da
 * quale include/dbcommon.php e' stato caricato; si puo' forzare con 'area'.
 *
 * USO MINIMO:
 *     require_once 'D:/.../<area>/include/dbcommon.php';          // o relativo
 *     require_once $_SERVER['DOCUMENT_ROOT'] . '/header/plank_header.php';
 *     $ctx = plank_header_boot(array('permissions' => array('mio_permesso')));
 *     plank_header_open('Titolo', array('css' => array('mio_modulo.css')));
 *     ?> <div class="pk-wrap"> ... </div> <?php
 *     plank_header_close();
 *
 * Tutto PHP 7.4 compatibile (produzione). Documentazione: /header/README.md
 * ------------------------------------------------------------------------- */

if (defined('PLANK_HEADER_LOADED')) { return; }
define('PLANK_HEADER_LOADED', 1);

/** Cartella web dei file comuni. */
define('PLANK_HEADER_URL', '/header/');

/* icone a linea singola: plank_header_icon('pencil') */
require_once __DIR__ . '/plank_icons.php';

/** Escape HTML. */
function plank_header_h($s)
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

/** Document root normalizzata (slash in avanti, senza slash finale). */
function plank_header_docroot()
{
    $root = isset($_SERVER['DOCUMENT_ROOT']) ? (string)$_SERVER['DOCUMENT_ROOT'] : '';
    $real = $root !== '' ? realpath($root) : false;
    return rtrim(str_replace('\\', '/', $real !== false ? $real : $root), '/');
}

/**
 * Web-path dell'area (progetto PHPRunner) della pagina, con slash iniziale e
 * finale: es. "/communications/". Se $override e' valorizzato vince lui.
 * Altrimenti: cartella padre dell'include/dbcommon.php caricato, rispetto alla
 * DOCUMENT_ROOT. Ripiego: "/plank/".
 */
function plank_header_area($override = null)
{
    if ($override !== null && $override !== '') {
        return '/' . trim(str_replace('\\', '/', (string)$override), '/') . '/';
    }
    static $area = null;
    if ($area !== null) { return $area; }

    $area = '/plank/';
    $root = plank_header_docroot();
    if ($root === '') { return $area; }

    foreach (get_included_files() as $f) {
        $f = str_replace('\\', '/', $f);
        if (!preg_match('#/include/dbcommon\.php$#i', $f)) { continue; }
        $dir = dirname(dirname($f));
        $real = realpath($dir);
        $dir = rtrim(str_replace('\\', '/', $real !== false ? $real : $dir), '/');
        // Windows: stessa cartella con maiuscole diverse (D: / d:)
        if (strncasecmp($dir . '/', $root . '/', strlen($root) + 1) === 0) {
            $area = '/' . trim(substr($dir, strlen($root)), '/') . '/';
            if ($area === '//') { $area = '/'; }
        }
        break;
    }
    return $area;
}

/**
 * URL di un asset con "?v=<mtime>" per non servire versioni vecchie dalla cache.
 * Accetta web-path assoluti ("/header/x.css") o relativi alla pagina ("x.css").
 * URL esterni (http...) tornano invariati.
 */
function plank_header_asset($url)
{
    $url = (string)$url;
    if ($url === '' || preg_match('#^([a-z]+:)?//#i', $url) || strpos($url, '?') !== false) {
        return $url;
    }
    if ($url[0] === '/') {
        $file = plank_header_docroot() . $url;
    } else {
        $file = dirname((string)(isset($_SERVER['SCRIPT_FILENAME']) ? $_SERVER['SCRIPT_FILENAME'] : '')) . '/' . $url;
    }
    $v = @filemtime($file);
    return $url . ($v ? '?v=' . $v : '');
}

/** <link rel="stylesheet"> versionato. */
function plank_header_css($url)
{
    echo '<link rel="stylesheet" type="text/css" href="' . plank_header_h(plank_header_asset($url)) . '">' . "\n";
}

/**
 * Lingua PHPRunner corrente ("Italian", "English", ...). Come le pagine generate
 * usa mlang_getcurrentlang(), che applica anche il cambio lingua (?language=...)
 * salvandolo in sessione; senza framework ripiega su $_SESSION['language'].
 */
function plank_header_lang()
{
    if (function_exists('mlang_getcurrentlang')) {
        return (string)mlang_getcurrentlang();
    }
    return isset($_SESSION['language']) ? (string)$_SESSION['language'] : '';
}

/** true se la lingua di sessione PHPRunner e' l'italiano. */
function plank_header_is_ita()
{
    return strtoupper(plank_header_lang()) === 'ITALIAN';
}

/** Messaggio dell'area nella lingua corrente (mlang_message), o il ripiego. */
function plank_header_msg($tag, $fallback)
{
    $m = function_exists('mlang_message') ? (string)@mlang_message($tag) : '';
    return $m !== '' ? $m : $fallback;
}

/**
 * Logo della navbar come nelle pagine generate: getProjectLogo(lingua) del
 * progetto (impostazione ProjectLogo, puo' cambiare con la lingua), con gli URL
 * relativi riportati alla radice dell'area. Ripiego: <area>images/plank.svg.
 */
function plank_header_logo_html($area)
{
    $html = function_exists('getProjectLogo') ? (string)@getProjectLogo(plank_header_lang()) : '';
    if (trim($html) === '') {
        return '<img src="' . plank_header_h($area . 'images/plank.svg') . '" height="30" style="margin-top: -7.5px" alt="Plank">';
    }
    return preg_replace_callback('#\b(src|href)=(["\'])(?![a-z]+:|/|\#|data:)([^"\']*)\2#i', function ($m) use ($area) {
        return $m[1] . '=' . $m[2] . $area . $m[3] . $m[2];
    }, $html);
}

/**
 * Lingue selezionabili dall'ingranaggio, come il blocco list_options legacy
 * (SetLangVars: le lingue del progetto diverse da quella corrente). Le lingue del
 * progetto sono i file <area>/include/lang/<Lingua>.php. Array nome => etichetta;
 * vuoto se l'area ha una sola lingua (niente ingranaggio).
 */
function plank_header_languages($area)
{
    $files = glob(plank_header_docroot() . $area . 'include/lang/*.php');
    if (!$files || count($files) < 2) {
        return array();
    }
    $labels = array('English' => 'English', 'Italian' => 'Italiano', 'German' => 'Deutsch',
                    'French' => 'Français', 'Spanish' => 'Español');
    $cur = strtoupper(plank_header_lang());
    $out = array();
    foreach ($files as $f) {
        $l = basename($f, '.php');
        if (strtoupper($l) !== $cur) { $out[$l] = isset($labels[$l]) ? $labels[$l] : $l; }
    }
    return $out;
}

/** URL della pagina corrente con language=<lingua> (come Runner: ?language=...). */
function plank_header_lang_url($lang)
{
    $uri = isset($_SERVER['REQUEST_URI']) ? (string)$_SERVER['REQUEST_URI'] : '';
    $path = (string)parse_url($uri, PHP_URL_PATH);
    parse_str((string)parse_url($uri, PHP_URL_QUERY), $q);
    $q['language'] = $lang;
    return $path . '?' . http_build_query($q);
}

/**
 * Login + permessi, come fanno le pagine generate (opzionale: chi ha gia' un suo
 * controllo accessi, es. tnotice con Auth, non lo usa). Da chiamare prima di
 * qualunque output. Opzioni:
 *   'permissions' => array(...)  basta uno dei permessi (in $_SESSION['permissions_new'])
 *   'denyUrl'     => URL se mancano i permessi (default: menu.php dell'area)
 * Ritorna array('userid','particella','isAdmin','userdata').
 */
function plank_header_boot($opts = array())
{
    add_nocache_headers();
    Security::processLogoutRequest();

    if (!isLogged()) {
        Security::saveRedirectURL();
        redirectToLogin();
        exit;
    }

    $denyUrl = isset($opts['denyUrl']) ? $opts['denyUrl'] : plank_header_area(isset($opts['area']) ? $opts['area'] : null) . 'menu.php';
    if (!empty($opts['permissions'])) {
        $perms = isset($_SESSION['permissions_new']) && is_array($_SESSION['permissions_new']) ? $_SESSION['permissions_new'] : array();
        if (!array_intersect((array)$opts['permissions'], $perms)) {
            header('Location: ' . $denyUrl);
            exit;
        }
    }

    $ud = Security::currentUserData();
    $userid = isset($ud['userid']) ? trim((string)$ud['userid']) : '';
    return array(
        'userid'     => $userid,
        'particella' => isset($ud['particellaazienda']) ? trim((string)$ud['particellaazienda']) : '',
        'isAdmin'    => ($userid === 'admingpe'),
        'userdata'   => $ud,
    );
}

/**
 * Tag <link> del tema legacy dell'area: gli stessi file e nello stesso ordine
 * di classes/pdlayout.php::getCSSFiles (tema paper/small, font-awesome,
 * custom.css, fonts.css), cosi' la navbar e' identica alle pagine generate.
 * Poi i CSS comuni di /header.
 */
function plank_header_theme_css($opts = array())
{
    $area = plank_header_area(isset($opts['area']) ? $opts['area'] : null);
    plank_header_css($area . 'styles/bootstrap/paper/small/style.css');
    plank_header_css($area . 'styles/font-awesome/css/font-awesome.min.css');
    plank_header_css($area . 'styles/custom/custom.css');
    plank_header_css($area . 'fonts/fonts.css');
    plank_header_css(PLANK_HEADER_URL . 'plank_navbar.css');
    if (!isset($opts['pageCss']) || $opts['pageCss']) {
        plank_header_css(PLANK_HEADER_URL . 'plank_page.css');
    }
}

/**
 * Documento completo fino alla navbar compresa: <!doctype>, <head> (tema
 * dell'area, CSS comuni, CSS del modulo), <body>, navbar.
 * Opzioni:
 *   'area'           web-path dell'area se non va ricavato da dbcommon.php
 *   'css'            array di CSS del modulo (relativi alla pagina o assoluti), dopo quelli comuni
 *   'head'           HTML aggiuntivo per <head> (gia' pronto, non viene escapato)
 *   'bodyClass'      classi del <body>
 *   'pageCss'        false = non caricare /header/plank_page.css
 *   'home'           link del logo            (default: <area>menu.php)
 *   'userinfo'       link "Dati utente"       (default: <area>userinfo.php)
 *   'logout'         link "Esci"              (default: <area>menu.php?a=logout)
 *   'changePassword' true = voce "Cambia password" (<area>changepwd.php), o un URL
 *   'avvisi'         false = niente avvisi generali sotto la navbar (default: mostrati se ce ne sono)
 */
function plank_header_open($title, $opts = array())
{
    $lang = plank_header_is_ita() ? 'it' : 'en';
    echo "<!DOCTYPE html>\n<html lang=\"" . $lang . "\">\n<head>\n";
    echo '<meta charset="utf-8">' . "\n";
    echo '<meta name="viewport" content="width=device-width, initial-scale=1">' . "\n";
    echo '<title>' . plank_header_h($title) . "</title>\n";
    plank_header_theme_css($opts);
    foreach ((isset($opts['css']) ? (array)$opts['css'] : array()) as $css) {
        plank_header_css($css);
    }
    if (!empty($opts['head'])) { echo $opts['head'] . "\n"; }
    echo "</head>\n<body" . (!empty($opts['bodyClass']) ? ' class="' . plank_header_h($opts['bodyClass']) . '"' : '') . ">\n";
    plank_header_navbar($opts);
}

/**
 * Solo la navbar (per chi stampa da se' <head>: in quel caso servono anche i
 * CSS di plank_header_theme_css()). Carica jQuery del framework
 * (<area>include/loadfirst.js), che serve anche al footer.
 */
function plank_header_navbar($opts = array())
{
    if (!class_exists('Security')) { return; }   // dbcommon non incluso

    $area  = plank_header_area(isset($opts['area']) ? $opts['area'] : null);
    $isIta = plank_header_is_ita();
    $ud    = Security::currentUserData();
    $ud    = is_array($ud) ? $ud : array();
    // nome sul pulsante: come {$username} delle pagine generate (runnerpage.php assegna
    // $_SESSION["UserName"], il nome visualizzato, salvato gia' escapato), poi lo userid
    $uname = trim(html_entity_decode(isset($_SESSION['UserName']) ? (string)$_SESSION['UserName'] : '', ENT_QUOTES, 'UTF-8'));
    if ($uname === '') {
        $uname = !empty($ud['userid']) ? (string)$ud['userid'] : '';
    }

    $nav = array(
        'area'     => $area,
        'isIta'    => $isIta,
        'logo'     => plank_header_logo_html($area),
        'languages'=> plank_header_languages($area),
        'lbUserInfo' => plank_header_msg('USERINFO',        $isIta ? 'Profilo utente'  : 'User info'),
        'lbLogout'   => plank_header_msg('LOG_OUT',         'Log out'),
        'lbPwd'      => plank_header_msg('CHANGE_PASSWORD', $isIta ? 'Cambia password' : 'Change password'),
        'home'     => !empty($opts['home'])     ? $opts['home']     : $area . 'menu.php',
        'userinfo' => !empty($opts['userinfo']) ? $opts['userinfo'] : $area . 'userinfo.php',
        'logout'   => !empty($opts['logout'])   ? $opts['logout']   : $area . 'menu.php?a=logout',
        'changepwd'=> empty($opts['changePassword']) ? ''
                      : (is_string($opts['changePassword']) ? $opts['changePassword'] : $area . 'changepwd.php'),
        'username' => $uname,
        // token opaco per-utente: sigilla le cache client della navbar (vedi footer/sections/menu-navbar.php)
        'userkey'  => !empty($ud['userid'])
                      ? md5($ud['userid'] . '|' . (isset($ud['particellaazienda']) ? $ud['particellaazienda'] : ''))
                      : 'anon',
    );
    include __DIR__ . '/navbar.php';
    plank_header_avvisi($opts);
}

/**
 * Avvisi generali di Plank attivi per l'utente: righe di comm.plank_notifichegeneriche (pagina PHPRunner
 * "Notifiche generiche"), le stesse che le pagine generate mostrano col pop-up di
 * /plank/js/cookienotifichegeneriche.js + /plank/ck1_ng.php, che queste pagine non caricano.
 * Stessa selezione di ck1_ng.php: NOW() del DB tra valida_dal e valida_al (date in UTC come il DB; la pagina
 * di inserimento converte dall'ora dell'utente), azienda vuota = tutti, altrimenti solo la particella dell'utente.
 * DB::Query e' silenziosa: con un errore o senza la tabella (aree su un altro DB) nessun avviso, la pagina va avanti.
 */
function plank_header_avvisi_attivi()
{
    if (!class_exists('DB') || !class_exists('Security')) { return array(); }
    $ud = Security::currentUserData();
    if (!is_array($ud) || trim(isset($ud['userid']) ? (string)$ud['userid'] : '') === '') { return array(); }
    $part = isset($ud['particellaazienda']) ? trim((string)$ud['particellaazienda']) : '';
    $part = function_exists('db_addslashes') ? db_addslashes($part) : addslashes($part);
    $out = array();
    try {
        $r = DB::Query('SELECT idnotifica, messaggio FROM comm.plank_notifichegeneriche'
            . ' WHERE NOW() >= valida_dal AND NOW() <= valida_al'
            . " AND (IFNULL(azienda, '') = '' OR azienda = '" . $part . "')"
            . ' ORDER BY valida_dal, idnotifica LIMIT 5');
        while ($r && ($row = $r->fetchAssoc())) {
            if (trim((string)$row['messaggio']) !== '') { $out[] = $row; }
        }
    } catch (Throwable $e) {
        return array();
    }
    return $out;
}

/**
 * Testo di un avviso: e' HTML (tag, link, entita'), come nel pop-up legacy. Lo scrivono solo gli amministratori
 * nella pagina "Notifiche generiche". Se non contiene tag, gli a capo del campo diventano <br>, cosi' anche un
 * testo semplice su piu' righe si legge come e' stato scritto. In pagina lo mette il JS con innerHTML dentro il
 * riquadro: un tag lasciato aperto o un </div> di troppo restano li' e non rompono il resto della pagina.
 */
function plank_header_avviso_html($m)
{
    $m = trim((string)$m);
    if ($m === strip_tags($m)) {
        return nl2br($m, false);
    }
    return $m;
}

/**
 * Riquadro degli avvisi generali, in alto al centro sotto la navbar, nello stile dei messaggi di errore Plank
 * (pk-msg error di plank_page.css: fondo bianco, scritta blu #2d2e83, contorno rosso, tondo rosso con la X).
 * CSS proprio, perche' non tutte le pagine caricano plank_page.css. Niente output se non ci sono avvisi.
 * Compare a ogni caricamento di pagina finche' l'avviso e' valido (deve essere ben visibile). La X lo chiude e
 * per 10 minuti non ricompare in questo browser (localStorage, per avviso: se il testo cambia ricompare subito).
 * Non compare dentro gli iframe (popup delle pagine): lo mostra gia' la pagina che li apre; se nella stessa pagina
 * arriva un secondo riquadro (popup caricato via AJAX) resta solo il primo.
 * Per non mostrarlo: opzione 'avvisi' => false di plank_header_open() / plank_header_navbar().
 * Lo usano anche le pagine generate (PHPRunner): /plank/include/header.php lo chiama al posto del vecchio pop-up
 * (js/cookienotifichegeneriche.js). Li' l'header esce subito dopo <body>, prima della navbar: per questo il
 * riquadro si mostra e si posiziona a DOMContentLoaded.
 */
function plank_header_avvisi($opts = array())
{
    static $fatto = false;
    if ($fatto || (isset($opts['avvisi']) && !$opts['avvisi'])) { return; }
    $fatto = true;
    $righe = plank_header_avvisi_attivi();
    if (!$righe) { return; }
    $chiudi = plank_header_is_ita() ? 'Chiudi' : 'Close';
    $id = 'pk-ng-' . substr(md5(uniqid('', true)), 0, 10);
    ?>
<!-- ===== avvisi generali Plank (comm.plank_notifichegeneriche) — /header/plank_header.php ===== -->
<style>
.pk-ng { position:fixed; left:50%; top:60px; z-index:1040; width:min(720px, calc(100vw - 24px)); display:flex; flex-direction:column; gap:8px;
    transform:translate(-50%, -12px); opacity:0; transition:opacity .25s ease, transform .25s ease; pointer-events:none; }
.pk-ng.on { opacity:1; transform:translate(-50%, 0); }
.pk-ng[hidden] { display:none !important; }
.pk-ng-msg { position:relative; pointer-events:auto; background:#fff; color:#2d2e83; border:calc(2.25px / var(--pk-z, 1)) solid red; border-radius:14px;
    padding:10px 42px 10px 44px; font-size:14px; font-weight:600; line-height:1.45; text-align:left; box-shadow:0 6px 24px rgba(45, 46, 131, .18); }
.pk-ng-msg::before { content:''; position:absolute; left:12px; top:10px; width:20px; height:20px; pointer-events:none;
    background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='12' fill='%23ff0000'/%3E%3Cpath d='M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4' fill='none' stroke='%23ffffff' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E") center / contain no-repeat !important; }
.pk-ng-t { min-width:0; overflow-wrap:anywhere; }
.pk-ng-t a, .pk-ng-t a:hover { color:#2d2e83; text-decoration:underline; }
.pk-ng-x { position:absolute; right:8px; top:7px; width:26px; height:26px; padding:0; border:0; border-radius:50%; background:transparent;
    color:#2d2e83; font-size:20px; line-height:26px; text-align:center; cursor:pointer; }
.pk-ng-x:hover, .pk-ng-x:focus-visible { background:#eef0f8; outline:none; }
@media (max-width: 767px) { .pk-ng-msg { font-size:13px; padding:8px 38px 8px 40px; } .pk-ng-msg::before { left:10px; top:8px; width:18px; height:18px; } .pk-ng-x { top:5px; } }
@media (prefers-reduced-motion: reduce) { .pk-ng { transition:none; } }
@media print { .pk-ng { display:none !important; } }
</style>
<div class="pk-ng" id="<?= $id ?>" role="alert" hidden>
<?php foreach ($righe as $r): ?>
  <div class="pk-ng-msg" data-k="<?= plank_header_h(md5($r['idnotifica'] . '|' . $r['messaggio'])) ?>">
    <div class="pk-ng-t" data-html="<?= plank_header_h(plank_header_avviso_html($r['messaggio'])) ?>"></div>
    <button type="button" class="pk-ng-x" title="<?= plank_header_h($chiudi) ?>" aria-label="<?= plank_header_h($chiudi) ?>">&times;</button>
  </div>
<?php endforeach; ?>
</div>
<script>
(function () {
    var box = document.getElementById('<?= $id ?>');
    if (!box) { return; }
    function via(n) { if (n && n.parentNode) { n.parentNode.removeChild(n); } }
    try { if (window.self !== window.top) { via(box); return; } } catch (e) { via(box); return; }
    // un riquadro c'e' gia' nella pagina (popup caricato via AJAX): resta quello
    var primo = document.querySelector('.pk-ng');
    if (primo && primo !== box) { via(box); return; }
    // chiuso con la X: per 10 minuti non ricompare (per avviso; poi di nuovo a ogni caricamento di pagina)
    var PAUSA = 10 * 60 * 1000, ora = Date.now(), st = null;
    try { st = window.localStorage; } catch (e) { st = null; }
    // chiusure di piu' di un giorno fa: tolte, per non accumulare chiavi
    try {
        for (var i = st ? st.length - 1 : -1; i >= 0; i--) {
            var k = st.key(i);
            if (k && k.indexOf('pk_ng_') === 0 && ora - (parseInt(st.getItem(k), 10) || 0) > 864e5) { st.removeItem(k); }
        }
    } catch (e) {}
    var msgs = box.querySelectorAll('.pk-ng-msg');
    for (var j = 0; j < msgs.length; j++) {
        (function (m) {
            var key = 'pk_ng_' + m.getAttribute('data-k'), t = 0;
            try { t = st ? (parseInt(st.getItem(key), 10) || 0) : 0; } catch (e) { t = 0; }
            if (t && ora - t < PAUSA) { via(m); return; }
            var testo = m.querySelector('.pk-ng-t');
            testo.innerHTML = testo.getAttribute('data-html') || '';
            testo.removeAttribute('data-html');
            m.querySelector('.pk-ng-x').addEventListener('click', function () {
                try { if (st) { st.setItem(key, String(Date.now())); } } catch (e) {}
                via(m);
                if (!box.querySelector('.pk-ng-msg')) { via(box); }
            });
        })(msgs[j]);
    }
    if (!box.querySelector('.pk-ng-msg')) { via(box); return; }
    // sotto la navbar (.r-topbar-page, anche nelle pagine generate), qualunque sia la sua altezza: il menu la
    // riempie dopo, quindi si ricalcola anche al load e al resize
    function posiziona() {
        var nav = document.querySelector('.r-topbar-page');
        var giu = nav ? nav.getBoundingClientRect().bottom + (window.pageYOffset || 0) : 0;
        box.style.top = Math.round(Math.max(giu, 0) + 10) + 'px';
    }
    function mostra() {
        posiziona();
        box.hidden = false;
        setTimeout(function () { box.className += ' on'; }, 30);
    }
    window.addEventListener('load', posiziona);
    window.addEventListener('resize', posiziona);
    // pagine generate: l'header esce prima della navbar, che c'e' solo a DOM pronto
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mostra); } else { mostra(); }
})();
</script>
<!-- ================================================== /avvisi generali ======= -->
<?php
}

/**
 * Footer centralizzato, come nelle aree legacy (include/footer.php):
 * $footer_base = "/plank/" + include /footer/footer.php.
 * ATTENZIONE: il footer chiude la sessione (session_write_close) -> dopo questa
 * chiamata le scritture in $_SESSION vanno perse. Va messo in fondo alla pagina.
 */
function plank_header_footer()
{
    if (!class_exists('Security')) { return; }
    $footer_base = "/plank/";
    include plank_header_docroot() . '/footer/footer.php';
}

/** Footer + script comuni + chiusura del documento. */
function plank_header_close($opts = array())
{
    plank_header_footer();
    if (!isset($opts['dateInputs']) || $opts['dateInputs']) {
        // campi data gg/mm/aaaa (input.pk-date / input.pk-month), inerte se non ce ne sono
        echo "\n" . '<script src="' . plank_header_h(plank_header_asset(PLANK_HEADER_URL . 'plank_date.js')) . '"></script>';
    }
    echo "\n</body>\n</html>\n";
}
