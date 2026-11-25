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
 *   - stile comune dei contenuti (plank_page.css: card, KPI, bottoni, griglie...).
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
