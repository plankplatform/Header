<?php
/*
 * /header/plank_list.php — misure e colonna dei filtri di plank/invoices-v2 per ogni modulo (Linee Guida, sezione 6).
 * Si include dopo plank_header.php:
 *
 *   plank_header_open($title, array('css' => array(plank_list_css(), 'assets/xx.css'), 'head' => plank_list_head('xx')));
 *   echo '<div class="pk-wrap pk-dense pk-listpage xx-app">';    // pagina elenco (pk-dense da solo: le altre pagine)
 *   ...
 *   echo plank_list_script('xx');                                 // prima di plank_header_close()
 *
 * Markup della colonna: vedi /header/README.md (Pagina elenco con la colonna dei filtri).
 */

/** URL di plank_list.css (con la versione per la cache). */
function plank_list_css()
{
    return plank_header_asset(PLANK_HEADER_URL . 'plank_list.css');
}

/**
 * Script nel <head>, prima del disegno: html.pk-js, colonna nascosta (pk-noside) e larghezza (--pk-sidew) come le ha
 * lasciate l'utente in questo browser, cosi' la pagina non salta. $key = prefisso del modulo.
 */
function plank_list_head($key)
{
    $k = preg_replace('/[^a-z0-9_]/i', '', (string)$key);
    return '<script>document.documentElement.className+=" pk-js";try{if(localStorage.getItem("' . $k . '.side")==="0")'
        . 'document.documentElement.className+=" pk-noside";var w=parseInt(localStorage.getItem("' . $k . '.sidew"),10);'
        . 'if(w>=220&&w<=560)document.documentElement.style.setProperty("--pk-sidew",w+"px");}catch(e){}</script>';
}

/** plank_list.js e l'avvio, in fondo alla pagina (prima di plank_header_close). */
function plank_list_script($key)
{
    $k = preg_replace('/[^a-z0-9_]/i', '', (string)$key);
    return '<script src="' . plank_header_h(plank_header_asset(PLANK_HEADER_URL . 'plank_list.js')) . '"></script>' . "\n"
        . '<script>window.pkList && window.pkList.init({ key: "' . $k . '" });</script>' . "\n";
}

/*
 * Aiuti JS comuni (window.pkApp: api, messaggio a comparsa, conferma, modale, pannello «Azioni», blocchi, selezione).
 * Vedi /header/README.md, sezione «Aiuti JS comuni (plank_app.*)». Aggiunti il 2026-11-02 (modulo plank/Leads):
 *
 *   plank_header_open($t, array('css' => array(plank_list_css(), plank_app_css(), 'assets/xx.css'), 'head' => plank_list_head('xx')));
 *   ...
 *   echo plank_list_script('xx');
 *   echo plank_app_script(array('csrf' => $token, 'app' => '.xx-app', 'frameCss' => 'assets/xx_frame.css', 'msgs' => '#xx-msgs'));
 *   echo '<script src="assets/xx.js"></script>';                  // lo script del modulo usa pkApp
 *   plank_header_close();
 */

/**
 * Separatori del CSV a scelta (Linee Guida, sezione 6, «Separatore del CSV a scelta»; da plank/customers-v2, approvato il
 * 2026-11-27): codice del parametro sep (quello del dialogo di pkApp.csvSepField / csvSepEl) => carattere.
 */
function plank_list_csv_seps()
{
    return array('s' => "\xC2\xA7", 'semi' => ';', 'comma' => ',', 'pipe' => '|', 'tab' => "\t");
}

/**
 * Carattere del separatore dal codice mandato dal dialogo; con un codice mancante o non ammesso quello di $default (il
 * separatore della pagina vecchia di quell'elenco: per i clienti 's' = §).
 *
 *   $sep = plank_list_csv_sep(isset($_POST['sep']) ? $_POST['sep'] : '', 's');
 */
function plank_list_csv_sep($code, $default = 'semi')
{
    $m = plank_list_csv_seps();
    if (is_string($code) && isset($m[$code])) { return $m[$code]; }
    return isset($m[$default]) ? $m[$default] : ';';
}

/** URL di plank_app.css (con la versione per la cache), da mettere fra i 'css' di plank_header_open() dopo plank_list_css(). */
function plank_app_css()
{
    return plank_header_asset(PLANK_HEADER_URL . 'plank_app.css');
}

/**
 * Dati di avvio (JSON #pk-app-boot) e plank_app.js, in fondo alla pagina: prima dello script del modulo e di
 * plank_header_close(). pkApp si avvia da solo leggendo il JSON. $opts, tutte facoltative:
 *   'csrf'     token del modulo: va nel campo csrf e nell'header X-CSRF-Token delle POST di pkApp.api.post
 *   'app'      selettore del contenitore del modulo (default .pk-wrap.pk-dense): modale, messaggi e pannello ci vanno
 *              dentro e prendono il suo zoom al 90%
 *   'frameCss' foglio di stile del modulo per le pagine aperte negli iframe di pkApp.modal (relativo alla pagina o assoluto)
 *   'msgs'     selettore del contenitore dei messaggi (pk-msg di «Sessione scaduta»)
 *   'zoomVar'  variabile CSS dello zoom (default --pk-z di plank_list.css)
 * Lingua (plank_header_is_ita) e disegni delle icone (plank_header_icon_paths) li aggiunge da sola.
 */
function plank_app_script($opts = array())
{
    $opts = is_array($opts) ? $opts : array();
    $boot = array('lang' => plank_header_is_ita() ? 'it' : 'en');
    foreach (array('csrf', 'app', 'msgs', 'zoomVar') as $k) {
        if (isset($opts[$k]) && is_scalar($opts[$k]) && (string)$opts[$k] !== '') { $boot[$k] = (string)$opts[$k]; }
    }
    if (!empty($opts['frameCss']) && is_string($opts['frameCss'])) { $boot['frameCss'] = plank_header_asset($opts['frameCss']); }
    if (function_exists('plank_header_icon_paths')) { $boot['icons'] = plank_header_icon_paths(); }
    // JSON dentro <script>: "</script>" impossibile (HEX_TAG), apici e & come \u00..
    $json = json_encode($boot, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) { $json = '{}'; }
    return '<script type="application/json" id="pk-app-boot">' . $json . '</script>' . "\n"
        . '<script src="' . plank_header_h(plank_header_asset(PLANK_HEADER_URL . 'plank_app.js')) . '"></script>' . "\n";
}
