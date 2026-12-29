# /header — cornice Plank comune per le pagine standalone

Asset **condivisi** (alla web-root, come `/footer`) a cui puntano tutte le nuove
aree scritte a mano fuori dal generatore PHPRunner. Danno alla pagina la stessa
cornice delle pagine generate della sua area:

- **navbar legacy 1:1**: markup del blocco `supertop` di `templates/_global_menu.htm`,
  CSS del tema **dell'area** (gli stessi di `classes/pdlayout.php::getCSSFiles`),
  voci popolate da `/plank/Start/Menu/plank_menu_navbar.js` (menu dal DB, grafi, preferiti).
  Stesse fonti delle pagine generate: logo = `getProjectLogo(lingua)` del progetto
  (in communications `plank.png` in inglese, `plank.svg` in italiano), nome sul pulsante =
  `$_SESSION["UserName"]` (come `runnerpage.php`), voci del menu utente = `mlang_message()`
  (USERINFO, LOG_OUT, CHANGE_PASSWORD), ingranaggio ⚙ delle lingue se l'area ne ha più di
  una (`<area>/include/lang/*.php`; link `?language=...` come `SetLangVars`), cella vuota
  `loginform_login`. Misurato contro `communications/menu.php`: posizioni identiche al pixel;
- **footer centralizzato** `/footer/footer.php`: bottoni flottanti in basso a destra,
  chat, notifiche, FAQ, mappa-menu ⛬ inline, logo azienda, versione;
- **stile comune dei contenuti** (`plank_page.css`, classi `pk-*`) e campi data gg/mm/aaaa.

Nasce dal modulo `portman/deal_pce` (`lib/plank_navbar.php`, `plank_footer.php`,
`plank_page.css`, `plank_date.js`): stesso comportamento, ma indipendente
dall'area e dalla profondità della cartella, così non si copia più `lib/`.

Utilizzatori: `communications/tnotice` (Certified Communications, area communications),
`plank/repository-v2` (Repository file aziendali, area plank), `hr/jobs` (Mansionario HR, area hr),
`systems/dns` (Indirizzo DNS su plank.global, area systems), `communications/webroom` (Webroom: room,
registrazioni, trascrizioni, area communications), `systems/smartforms` (Smart Form: moduli, editor,
analisi delle compilazioni, area systems).

---

## File

| File | Cosa fa |
|---|---|
| `plank_header.php` | API PHP: `plank_header_open/close/boot/navbar/footer/area/asset` |
| `navbar.php` | markup della navbar (incluso da `plank_header_navbar()`) |
| `plank_navbar.css` | ritocchi alla navbar fuori dalle pagine generate (flex, collapse mobile) |
| `plank_navbar.js` | porting minimo del Dropdown di `RunnerAll.js` (toggle, click fuori, Esc, hamburger) |
| `plank_page.css` | classi `pk-*` (card, KPI, bottoni, liste, stati, messaggi, form, modale, icone). Le liste sono come quelle di `portman/deal_pce` |
| `plank_icons.php` | icone a linea singola: `plank_header_icon($nome, $classe = '', $px = 18)` (SVG in linea, incluso da `plank_header.php`). Nomi in «Icone» sotto |
| `plank_date.js` | campi `input.pk-date` (gg/mm/aaaa) e `input.pk-month` (mm/aaaa); suggerimento «Apri calendario» / «Open calendar» e messaggio di data non valida nella lingua della pagina (`<html lang>` di `plank_header_open()`, poi `window.__plankLang`); il formato resta gg/mm/aaaa |
| `.htaccess` | dal web solo CSS e JS (e in futuro immagini e font): 403 per README, documenti, export, backup (per estensione, come `modello-modulo`), per i PHP che si includono soltanto (`plank_header`, `navbar`, `plank_icons`, `plank_list`, per nome) e per i file nascosti; niente elenco della cartella. Un PHP nuovo da chiamare dal browser **non** va nell'elenco per nome |
| `plank_list.css` | **misure e colonna dei filtri di `plank/invoices-v2`, da usare sempre**: `pk-dense` (modulo al 90%, testo 13px, titolo 20px, bottoni e campi compatti), `pk-listpage` (pagina elenco a tutta larghezza, scorre solo il contenuto, intestazione della lista ferma; dal 2026-11-22 barra degli strumenti fissa in alto `pk-fixbar` / `pk-fixtabs`), `pk-main` / `pk-side` / `pk-content` (colonna dei filtri ridimensionabile e richiudibile, campi a griglia secondo la larghezza, da telefono una card chiusa su una riga) |
| `plank_list.js` | i comportamenti di `plank_list.css`: `pkList.init({ key: 'xx' })`; `pkList.refit()` rifà le misure (dal 2026-11-22) |
| `plank_list.php` | `plank_list_css()`, `plank_list_head($key)` (stato della colonna prima del disegno), `plank_list_script($key)`; `plank_app_css()`, `plank_app_script($opts)` (aiuti JS comuni) |
| `plank_app.js` | **aiuti JS comuni dei moduli**, un solo oggetto globale `window.pkApp`: API JSON (token CSRF, 401 → login, timeout, rete), messaggio a comparsa, conferma, modale con contenuto o iframe, pannello «Azioni», elenco a blocchi keyset, selezione fra i blocchi, zoom. Vedi «Aiuti JS comuni (`plank_app.*`)» |
| `plank_app.css` | lo stile di `plank_app.js` (solo classi nuove: chi non lo include non cambia) |

Le regole grafiche e di contesto per i moduli nuovi (colori, stati, liste, icone, niente
bordi, struttura della cartella, pubblicazione, test) sono nelle **Linee Guida Grafica Plank**:
`C:\Users\dzingaretti\Documents\Linee Guida Grafica Plank\README.md`.

Tutto PHP 7.4 compatibile (produzione).

---

## Uso

```php
<?php
require_once __DIR__ . '/../include/dbcommon.php';                 // dbcommon DELL'AREA, prima di tutto
require_once $_SERVER['DOCUMENT_ROOT'] . '/header/plank_header.php';

$ctx = plank_header_boot(array('permissions' => array('mio_permesso')));   // opzionale
plank_header_open('Titolo pagina', array('css' => array('mio_modulo.css')));
?>
<div class="pk-wrap">
  <div class="pk-card"> ... </div>
</div>
<?php plank_header_close(); ?>
```

### L'area si ricava da sola

L'**area** è la web-root del progetto PHPRunner (quella con `styles/`,
`include/loadfirst.js`, `images/plank.svg`, `menu.php`, `userinfo.php`).
`plank_header_area()` la ricava da **quale `include/dbcommon.php` è stato caricato**,
rispetto a `DOCUMENT_ROOT`: una pagina in `communications/tnotice/public/` che
include `communications/include/dbcommon.php` → `/communications/`. Per forzarla:
opzione `'area' => '/portman/'`. Ripiego se non trovata: `/plank/`.

### `plank_header_open($title, $opts)`

Stampa `<!DOCTYPE html>`, `<head>` e navbar. Ordine dei CSS: tema dell'area
(`styles/bootstrap/paper/small/style.css`, font-awesome, `styles/custom/custom.css`,
`fonts/fonts.css`), poi `/header/plank_navbar.css`, `/header/plank_page.css`, poi i CSS
del modulo: così il modulo può ridefinire tutto. Tutti con `?v=<mtime>`.

| Opzione | Default | |
|---|---|---|
| `area` | da `dbcommon.php` | web-path dell'area |
| `css` | — | CSS del modulo (relativi alla pagina o assoluti) |
| `head` | — | HTML extra per `<head>` |
| `bodyClass` | — | classi del `<body>` |
| `pageCss` | `true` | `false` = non caricare `plank_page.css` |
| `home` | `<area>menu.php` | link del logo (il footer lo riscrive comunque su `/plank/menu.php`) |
| `userinfo` | `<area>userinfo.php` | voce "Profilo utente" |
| `logout` | `<area>menu.php?a=logout` | voce "Log out": `menu.php` chiama `Security::processLogoutRequest()` e rimanda al login configurato nel progetto, come il logout delle pagine legacy |
| `changePassword` | `false` | `true` = voce "Cambia password" (`<area>changepwd.php`), oppure un URL |
| `avvisi` | `true` | `false` = niente avvisi generali sotto la navbar (vedi Storico 2026-12-29) |

### `plank_header_close($opts)`

Footer centralizzato (`$footer_base = "/plank/"` + `/footer/footer.php`, come
`include/footer.php` delle aree legacy), `plank_date.js` (`'dateInputs' => false`
per non caricarlo), chiusura del documento.

### `plank_header_boot($opts)`

Per chi non ha già un controllo accessi (tnotice usa il suo `Auth`): come fanno le
pagine generate, `add_nocache_headers()`, `Security::processLogoutRequest()`,
se non loggato `saveRedirectURL()` + `redirectToLogin()`, poi i permessi
(`'permissions' => array(...)`, ne basta uno, da `$_SESSION['permissions_new']`;
se mancano redirect a `'denyUrl'`, default `<area>menu.php`). Ritorna
`array('userid','particella','isAdmin','userdata')`.

### Altre funzioni

`plank_header_navbar($opts)` (solo navbar, per chi stampa da sé `<head>`: servono
anche i CSS di `plank_header_theme_css($opts)`), `plank_header_footer()`,
`plank_header_asset($url)` (URL con `?v=<mtime>`), `plank_header_css($url)`,
`plank_header_h($s)`, `plank_header_lang()` (lingua corrente via `mlang_getcurrentlang()`,
che applica anche `?language=`), `plank_header_is_ita()`, `plank_header_msg($tag, $ripiego)`,
`plank_header_logo_html($area)`, `plank_header_languages($area)`.
`plank_header_edit_link($url, $titolo, $aria)` e `plank_header_view_link($url, $titolo, $aria)`: matitina e
lentina native delle liste (glyphicon 12px, nella cella `pk-editcell`): la matitina sulle righe che si
modificano, la lentina sulle altre.

### Icone (`plank_icons.php`)

Griglia 24×24, solo tratto 1.8 `currentColor`, estremi arrotondati; in PHP `plank_header_icon($nome, $classe, $px)`,
in JS `pkApp.icon($nome, $px)` (i disegni arrivano dal JSON di `plank_app_script()`). Nomi (70):
`pencil`, `trash`, `plus`, `x`, `check`, `chevron`, `chevron-down`, `arrow-up`, `arrow-down`, `arrow-left`,
`arrow-right`, `search`, `filter`, `eye`, `user`, `users`, `building`, `calendar`, `clock`, `file`, `folder`, `archive`,
`upload` (anche **Esporta**: i dati escono da Plank), `download` (anche **Importa**: i dati entrano in Plank), `sync`,
`lock`, `link`, `external`, `copy`, `comment`, `info`, `alert`, `more`, `list`, `play`,
`video`, `mail`, `grip`, `undo`, `redo`, `chart`, `sparkle`, `bell` (avvisi), `phone` (chiamate: cornetta),
`board` (bacheca kanban a colonne), `flag` (un passo da fare), `star` (preferito); utility e pagamenti (2026-11-05):
`plug`, `flame`, `gauge`, `globe`, `hand`, `box`, `cart`, `bolt-cycle`, `tv`, `half`, `pause`, `ban`; `hierarchy`
(organigramma: il multi level di un utente, parent e parent chain, 2026-11-07); `file-check` (documento generato),
`send` (inviato: aeroplanino), `receipt` (righe di un documento: scontrino) (2026-11-17); `qrcode` (registrare o usare
un authenticator: codice QR, 2026-11-18); posta (2026-11-24, `communications/webmail-v2`): `reply`, `reply-all`, `forward`
(rispondi, rispondi a tutti, inoltra), `paperclip` (allegato di un'e-mail: `file` resta il documento), `inbox` (posta in
arrivo: `mail` resta la busta che scrive); `arrows-h` (freccia orizzontale a due punte: copia un valore sui record collegati, il
⇔ della pagina vecchia dei clienti; 2026-11-27, `plank/customers-v2`). Un'icona = un significato: `check`
solo per «fatto/confermato», `chart` solo per i grafici. Un nome sconosciuto dà una stringa vuota.

### Pagina elenco con la colonna dei filtri (`plank_list.*`)

Da usare **sempre** (Linee Guida, sezione 1 punto 9 e sezione 6): ogni pagina elenco ha la colonna dei filtri a
sinistra e ogni pagina le misure delle fatture. Esempio completo e piccolo: `systems/params/index.php`.

```php
require_once $_SERVER['DOCUMENT_ROOT'] . '/header/plank_list.php';
plank_header_open($titolo, array('css' => array(plank_list_css(), 'assets/xx.css'), 'head' => plank_list_head('xx')));
echo '<div class="pk-wrap pk-dense pk-listpage xx-app">';   // pagina di modifica: 'pk-wrap pk-dense xx-app'
// <div class="pk-head"><h1 class="pk-title">…</h1></div>  messaggi
// <div class="pk-main">
//   <aside class="pk-card pk-side"><div class="pk-sidein">
//     <div class="pk-sidehead"><span class="pk-sidet">Filtri</span> Filtra (submit form=…) · Azzera · <button class="pk-ib pk-jsonly" data-pk-sidex>×</button></div>
//     <form class="pk-filter" id="…"> .fld.pk-fqs (ricerca) · .fld.pk-fmobw (<button data-pk-fmob>Filtri</button>)
//       · .pk-fgrp (titoletto) · .fld[data-f] (.w-s / .w-m corti) · .fld.pk-fbtns (Filtra, Azzera .pk-freset: da telefono) </form>
//   </div></aside>
//   <div class="pk-sidegrip pk-jsonly" role="separator" tabindex="0" …></div>
//   <div class="pk-content"> <button class="pk-btn ghost small pk-sidebtn pk-jsonly" hidden>Filtri</button> · pk-tabs ·
//     stati della linguetta · table.pk-table.pk-sticky · pk-note </div>
// </div>
echo '</div>';
echo plank_list_script('xx');   // prima di plank_header_close()
```

La larghezza della colonna e la scelta di chiuderla restano nel browser (`xx.sidew`, `xx.side`). Lo zoom al 90% sta
sui figli del contenitore: le misure dello schermo scritte negli stili si dividono per `pkList.init(...).zf()`.

**Fuoco.** Il bottone premuto sparisce, quindi `plank_list.js` sposta il fuoco (prima cadeva sul `BODY`): chiudendo con
«×» va al bottone «Filtri» (`.pk-sidebtn`); riaprendo con «Filtri» da tastiera (Invio, spazio) va al primo campo della
colonna (`.pk-filter`: `input`/`select`/`textarea` visibili, non `tabindex="-1"`), col mouse o col tocco al titolo
`.pk-sidet` (gli mette `tabindex="-1"`: niente tastiera virtuale del tablet). Col mouse la lista non scorre
(`preventScroll`). Nessun markup nuovo da aggiungere nei moduli.

**Barra degli strumenti fissa in alto** (dal 2026-11-22, Linee Guida sezione 6, «Barra degli strumenti fissa in alto»).
In un elenco grande con la selezione e il pannello «Azioni», dentro `.pk-content`, due blocchi: `div.pk-fixbar` attorno
alla barra delle azioni e alla riga della selezione (`.pk-selbar`), sempre fermo in alto scorrendo l'elenco;
`div.pk-fixtabs` attorno a linguette e stati, fermo anche lui da 721px con la finestra alta almeno 720px. Messaggi, avvisi
e note restano fuori (scorrono). `plank_list.js` scrive le cime in px del modulo (`--pk-fixa`, `--pk-fixh`: l'intestazione
di `table.pk-sticky` si ferma subito sotto), lo `scroll-padding-top` di quello che scorre, la striscia bianca sullo
spazio in cima di `.pk-listpage` quando la pagina è scesa (`.pk-fixsu`, `--pk-fixgap`) e l'ombra solo quando i blocchi
sono fermi davvero (`is-stuck`). I blocchi si cercano a ogni misura: se lo script del modulo li mette dopo
`pkList.init`, chiama `pkList.refit()`. `pkApp.sel` con la riga dentro `.pk-fixbar` non mette più `pk-stickbar`.

```html
<div class="pk-fixbar"><div class="xx-bar">Filtri · Azioni · Esporta …</div><div class="pk-selbar" …>…</div></div>
<div class="pk-fixtabs"><nav class="pk-tabs">…</nav> stati della linguetta</div>
<!-- messaggi, note --> <div class="pk-tablewrap"><table class="pk-table pk-sticky">…</table></div>
```

### Aiuti JS comuni (`plank_app.*`)

Le regole delle Linee Guida (sezioni 4-6) scritte **una volta**: finora ogni modulo ne aveva una copia
(`plank/invoices-v2` `iv.js`, `plank/rates-v2` `rt.js`, `plank/CreditCheck` `ck.js`), che **resta** dov'è finché non si torna a
lavorare su quei moduli (Linee Guida, sezione 14). `plank/invoices-v2` usa `pkApp` dal 2026-11-05 per api, messaggio a
comparsa, conferme e pannello «Azioni» (`assets/iv.js`; avvio in `iv_open()` / `iv_close()` di `initialize/iv_lib.php`,
con `zoomVar` `--iv-z`); tiene la sua modale delle pagine vecchie, i blocchi e la selezione. I moduli nuovi usano `window.pkApp` e nel loro JS tengono solo la logica propria. Vanilla JS, sintassi
ES5 come gli altri JS di `/header`, nessuna dipendenza. Primo utilizzatore: `plank/Leads` (`assets/ld.js`,
`assets/ld_lead.js`; avvio e chiusura della pagina in `events/ld_ui.php`, `ldu_open()` / `ldu_close()`). Regola nelle
Linee Guida, sezione 6 («Aiuti JS comuni»): i moduli nuovi li usano e non li copiano.

```php
require_once $_SERVER['DOCUMENT_ROOT'] . '/header/plank_list.php';
plank_header_open($t, array('css' => array(plank_list_css(), plank_app_css(), 'assets/xx.css'), 'head' => plank_list_head('xx')));
// ... pagina: div.pk-wrap.pk-dense[.pk-listpage].xx-app, messaggi in #xx-msgs ...
echo plank_list_script('xx');
echo plank_app_script(array('csrf' => $token, 'app' => '.xx-app', 'frameCss' => 'assets/xx_frame.css', 'msgs' => '#xx-msgs'));
echo '<script src="' . plank_header_h(plank_header_asset('assets/xx.js')) . '"></script>';   // usa pkApp
plank_header_close();
```

`plank_app_script($opts)` stampa il JSON `<script type="application/json" id="pk-app-boot">` (lingua da
`plank_header_is_ita()`, disegni delle icone da `plank_header_icon_paths()`, e le opzioni `csrf`, `app`, `frameCss`
con `?v=`, `msgs`, `zoomVar`) e `plank_app.js` con `?v=<mtime>`; `pkApp` si avvia da solo leggendo il JSON. Senza
`plank_app_script()`: `pkApp.init({...})`, oppure il token in `<meta name="pk-csrf" content="...">`.

**Dove vanno modale, messaggio e pannello.** Dentro il contenitore del modulo (`app`, di base `.pk-wrap.pk-dense`), come
figli diretti: prendono lo zoom al 90% di `plank_list.css` come in `invoices-v2`, e le misure dello schermo che `pkApp`
scrive negli stili (posizione del pannello, altezza dell'iframe) sono divise per `pkApp.zf()`.

#### API

| Funzione | Cosa fa |
|---|---|
| `pkApp.init(o)` | `o`: `csrf`, `lang` (`'it'`/`'en'`), `app` (selettore o elemento), `frameCss`, `msgs` (selettore dei messaggi), `zoomVar` (`'--pk-z'`), `icons` (nome → disegno), `boot` (id del JSON, `'pk-app-boot'`). La prima volta legge anche il JSON e il `<meta>`; poi cambia solo le chiavi passate. Ritorna `pkApp` |
| `pkApp.api.get(url, params, o)` | GET JSON → `Promise` del JSON con `ok: true`. `params`: oggetto (array come `k[]=v`, oggetti come `k[kk]=v`, vero/falso come `1`/`0`, `null` saltati), stringa o `URLSearchParams` |
| `pkApp.api.post(url, data, o)` | POST con il token nel campo `csrf` **e** nell'header `X-CSRF-Token` (+ `X-Requested-With`). `data`: oggetto (come sopra), `FormData` (il campo `csrf` si aggiunge), o con `o.json` corpo JSON (solo l'header) |
| `o` delle due | `busy` (POST: sì, GET: no) «Operazione in corso…» dopo 600 ms · `busyText` · `quiet` (niente messaggio per la rete) · `signal` (`AbortController`) · `headers` · `json` |
| `pkApp.toast(msg, kind, o)` | messaggio a comparsa in basso al centro, **uno alla volta**. `kind`: `'ok'` (fondo bianco, testo blu, contorno e tondo `limegreen` con la spunta bianca), `'error'` (fondo bianco, testo blu, contorno e tondo `red` con la X bianca, `role=alert`), `'info'` (bianco, blu; default), `'busy'` (cerchietto, resta). Dura 3 s, 6 s se errore, 8 s con `o.href` + `o.label` (+ `o.target`) o `o.fn` + `o.label` (bottone); `o.ms` per cambiarlo. Ritorna l'elemento |
| `pkApp.hideToast()` | lo toglie |
| `pkApp.busy(text)` | «Operazione in corso…» se dopo 600 ms non è finita; ritorna `stop()` (lo annulla o lo toglie; un altro messaggio lo sostituisce) |
| `pkApp.fail(e)` | `.catch(pkApp.fail)`: l'errore come messaggio, se `pkApp` non l'ha già mostrato (`e.shown`) |
| `pkApp.login(text)` | sessione scaduta (lo chiama `api` da solo): `pk-msg error` in `msgs` con «Vai al login», messaggio «… Ti porto al login…», dopo 1,5 s **ricarica la pagina** (il server salva l'indirizzo e manda al login). Dal 2026-11-23 al massimo 2 ricariche di fila a meno di 2 minuti l'una dall'altra senza una risposta buona in mezzo (`sessionStorage` `pk.loginReload`, azzerato da una risposta `ok`); poi, e quando `sessionStorage` non si può usare, resta solo il messaggio con il link, senza ricarica |
| `pkApp.confirmBox(o)` | conferma nel modulo, **mai `window.confirm`** → `Promise<boolean>`. `o`: `title`, `text` (o `html`), `ok` (`'OK'`), `cancel` (`'Annulla'`), `danger` (OK `pk-btn ghost pk-danger` rosso, fuoco su «Annulla»), `width` (520), `outside` (facoltativo: `true` = il clic fuori chiude; di base no, dal 2026-11-22; `noOutside` non serve più). Anche solo il testo: `confirmBox('Sicuro?')`. Esc, «×» e «Annulla» = `false` |
| `[data-pk-confirm]` | su un link o un bottone (anche submit): `data-pk-confirm="testo"`, `data-pk-title`, `data-pk-ok="Elimina"`, `data-pk-danger` (`data-pk-nooutside` resta valido e non serve più: dal 2026-11-22 il clic fuori non chiude mai). Chiede con `confirmBox` e poi rifà il clic (il link si apre, il form parte col suo bottone) |
| `pkApp.modal(o)` | modale `pk-backdrop`/`pk-modal` a strati (z-index 2000 + 10 per livello). `o`: `title`, `sub`, `html` / `node` / **`url`** (iframe), `width` (px), `height` (iframe, max 90% dello schermo), `frameCss` (`false` = nessuno; di base quello dell'avvio), `cls`, `onClose(why)`, `onLoad(iframe, livello)`, `outside` (facoltativo: `true` = il clic fuori chiude; di base no), `drag` (facoltativo: `false` = ferma; di base si sposta trascinando la testata da 721px, sempre tutta dentro la finestra, doppio clic sullo sfondo della testata = al suo posto, ogni apertura dal suo posto; titolo e sottotitolo restano testo che si seleziona e si copia), `noEsc`; `noOutside` non serve più (Linee Guida, sezione 6, «Modale», 2026-11-22). Ritorna il livello `{ el, box, body, frame, close(why), setTitle(s), setSub(s) }`; `why`: `'user'` (×, Esc, clic fuori con `outside`), `'done'`, `'parent'`, `'login'`. Fuoco sul primo campo **visibile** (o `[data-autofocus]`; un campo in una parte nascosta non lo prende), intrappolato nella modale, torna a chi l'ha aperta. `pkApp.modal.top()`, `pkApp.modal.closeAll(why)` |
| iframe di `modal` | pagina dello stesso sito: resta invisibile («Caricamento…») finché non è arrivato `frameCss` (il foglio del modulo per le pagine nei popup, es. `assets/xx_frame.css`, inserito come `link#pk-framecss`, con `html.pk-inframe`), di nuovo a ogni navigazione interna; titolo dal `<title>` se non c'è `title`; `window.close()` della pagina = `close('done')`; Esc anche dentro l'iframe; se finisce su `…/login.php` la modale si chiude e parte `pkApp.login()` |
| `pkApp.actions(P)` | pannello «Azioni» legato a `P.button`: desktop sotto il bottone, **gruppi a sinistra, voci del gruppo a destra** (passaggio, clic, fuoco); con un gruppo solo un elenco; da telefono (≤ 720px) **dal basso**, a fisarmonica, con il velo. Ritorna `{ open(), close(), toggle(), isOpen(), refresh(), set(groups), button }` |
| `P` | `button`, `groups` (array o funzione) `[{ id, label, icon, items }]` (i gruppi senza voci non compaiono), `sel` (un `pkApp.sel`: le voci si accendono e spengono con la selezione, anche a pannello aperto) o `count()`, `onRun(item, panel)`, `label`, `texts` (per cambiare i testi: `needSel`, `needOne`, `needN`, `noPerm`, `hintSel`, `hintOne`, `hintSelFilt`, `hintN`, `empty`) |
| voce (`item`) | `id` (`data-act`), `label`, `icon` (nome di `plank_icons.php` o SVG già pronto), `hint` (a destra in grigio; di base da `need`), `danger` (rossa), **`can`** (permesso deciso dal server: `false` = spenta) con **`why`** (il motivo, scritto sotto il nome), `need` (`'none'`, `'sel'`, `'one'`, `'selfilt'`, o un numero esatto), `confirm` (testo: chiede con `confirmBox`, rossa se `danger`), `href` (+ `target`: link vero) e `frame` (`true` o `{ width, height, title }`: l'`href` si apre nella modale), `run(item, panel)`, `title`, `hidden`, `desc` (facoltativa: breve descrizione sotto il nome, `.pk-mi-d`, anche a voce spenta). Le spente restano visibili col motivo; il clic mostra il motivo come messaggio. Tastiera: frecce su/giù, destra/sinistra fra gruppi e voci, Esc torna al bottone |
| `pkApp.blocks(o)` | elenco a blocchi **keyset**: il primo blocco lo scrive il server, i successivi arrivano da `o.url` quando la sentinella si avvicina (`IntersectionObserver`, 600px prima); dopo **3 blocchi da soli** serve «Carica altre» (che fa ripartire il conteggio). «Carica altre» non si disabilita mai durante il caricamento (`aria-disabled`, il clic si ignora): un bottone disabilitato perde il fuoco. Con il fuoco della tastiera sul bottone (Tab) niente blocchi da soli: li chiede Invio; se il bottone sparisce (finiti i blocchi) il fuoco va alla prima riga arrivata. Ritorna `{ reload(params, { keepScroll }), more(), refresh(), count(), state(), set({ cursor, more }), destroy() }`; `refresh()` = il contenitore che scorre è cambiato (es. il riquadro di ripiego della tabella che scorre da sé) |
| `o` di `blocks` | `url`, `target` (il `tbody`), `params` (oggetto o funzione: i filtri), `cursor` e `more` (dal server, per il primo blocco), `size` (50, mandato come `size`; `sizeParam: false` per non mandarlo), `autoMax` (3), `moreBox` (di base un `div.pk-more` dopo la tabella), `moreText`, `note` (riceve «N righe caricate · ce ne sono altre», o `noteText(n, more, res)`), `empty` (si mostra con 0 righe), `rowSel` (`':scope > [data-id]'`), `busyEl` (velo `pk-busy` durante la ricarica), `scroller` (di base il primo antenato che scorre: `.pk-listpage` con `html.pk-scroll`, sotto la finestra), `margin`, `sel` (ridipinge la selezione), `onRows(res, mode, list)` (solo per le righe arrivate dall'API: `'more'`/`'reload'`, non all'avvio; `res` è `null` se la ricarica è fallita), `onError(e, mode)` (di base `pkApp.fail`) |
| server di `blocks` | GET `url` + `params` + `cursor` (assente nel primo blocco) + `size` → `{ ok: true, html, n, cursor, more }`; `cursor` = chiave dell'ultima riga del blocco (keyset, `id < cursor`), mai un `OFFSET`; `more` vale solo con un `cursor`. Una ricarica interrompe quella prima (vince l'ultima) e riporta in vista l'inizio dell'elenco (`keepScroll` per non farlo) |
| `pkApp.sel(o)` | selezione **tenuta fra i blocchi** (Maiusc+clic = intervallo), riga selezionata `tr.pk-on` (`#e8e8f4`), casella di testa con lo stato intermedio, riga della selezione `.pk-selbar` (si mostra con almeno una riga; dentro `[data-pk-sel="loaded"]` «Seleziona tutte le caricate», `[data-pk-sel="none"]` «Deseleziona»), intestazione ferma sotto la riga (`table.pk-sticky.pk-stickbar`, `--pk-stick`; se la riga sta dentro `.pk-fixbar` l'intestazione si ferma sotto la barra fissa, `--pk-fixh` di `plank_list.js`). `o`: `container`, `rowSel` (`'tr[data-id]'`), `checkbox` (`'input.pk-selbox'`), `idAttr`, `all`, `bar`, `text` (`.pk-selbar-t`), `table`, `label(n, map)`, `data(tr)`, `onChange(sel)`. Ritorna `{ ids(), size(), has(id), get(id), set(id, on, data), clear(), selectLoaded(), paint(), listen(fn), map }`. Una ricarica dei blocchi non la svuota: lo decide il modulo (`clear()` quando cambiano i filtri) |
| `pkApp.zf(el)` | zoom del modulo (`--pk-z`: 0,9 da 721px, 1 sotto): le misure dello schermo (`getBoundingClientRect`, `innerHeight`) scritte negli stili di un figlio del modulo si dividono per questo |
| `pkApp.upload(url, fd, o)` | invio di un file **con la barra dell'avanzamento vero**, senza velo che blocca la pagina (Linee Guida, sezione 6, «Invio di un file con l'avanzamento vero», dal 2026-11-27). POST di `fd` (FormData: il token lo aggiunge lui) con `XMLHttpRequest`; la barra va nel contenitore `o.box` (lo riempie con `.pk-up`: testo a sinistra, tempo a destra, barra 8px `#f4f4f7` magenta). Fino a `o.send` % (70) i byte inviati, «X MB di Y MB · circa N s»; poi la lavorazione sul server con il tempo stimato (`o.readMs`, oppure `o.size` / `o.readMbps` MB/s, di base 8) senza arrivare in fondo; 100% con la risposta. `o.max` (byte): oltre, rifiuta prima di inviare (`e.tooBig`). `o.texts`: `{ send, read, done }`. Ritorna `{ done: Promise<json>, abort() }`; gli errori come `api` (`e.login`, `e.aborted` con «Invio interrotto.», `e.network`, `e.status`): `.catch(pkApp.fail)`. Errore o `abort()`: il contenitore si nasconde; riuscito: resta a 100% e il modulo va avanti |
| `pkApp.csvSepField(def)`, `csvSepEl(def, name)`, `csvSeps()` | **separatore del CSV a scelta** nel dialogo di Esporta (Linee Guida, sezione 6, dal 2026-11-27): codici `s` §, `semi` ;, `comma` ,, `pipe` \|, `tab`; `def` = il separatore della pagina vecchia di quell'elenco (di base `semi`). `csvSepField` dà il campo per i dialoghi dei moduli (`{ name: 'sep', type: 'radio', label, value, options }`), `csvSepEl` lo stesso come `fieldset.pk-csvsep` di scelte a pillola (radio `name="sep"`) per un form qualunque. Lato server il codice diventa il carattere solo con `plank_list_csv_sep($code, $default)` (`plank_list.php`; mappa in `plank_list_csv_seps()`), mai un carattere preso dal browser |
| altri | `pkApp.host()` (il contenitore), `pkApp.token()`, `pkApp.t(it, en)`, `pkApp.esc(s)`, `pkApp.el(tag, attrs, html)`, `pkApp.icon(nome, px, classe)`, `pkApp.nf(n, decimali)`, `pkApp.version` |

**Errori di `api`.** La `Promise` è rifiutata con un `Error` il cui `message` è già il testo per l'utente (IT/EN):
`{ ok: false, error: 'testo' }` → il testo; `error: 'timeout'` o `timeout: true` → «Ricerca troppo ampia o database
lento: aggiungi un filtro e riprova.»; `'db'`, `'csrf'` («La pagina è scaduta: ricaricala e riprova.»), `'forbidden'`
→ testi fissi; risposta non JSON → 404 «Funzione non disponibile…», 5xx «Errore del server (HTTP n)…», altro «Risposta
non valida…». Campi: `e.res`, `e.status`, `e.login`, `e.timeout`, `e.network`, `e.aborted`, `e.shown`. Da soli
`pkApp` mostra **solo** la rete (messaggio d'errore, salvo `quiet`) e la sessione scaduta (401 o `login: true`, o un
rimando a `…/login.php`); gli altri errori li mostra il modulo (`.catch(pkApp.fail)` o dentro un dialogo).

**Markup di una pagina elenco con «Azioni», selezione e blocchi** (dentro `.pk-content`; provato in
`scratchpad/test/demoapp/index.php`):

```html
<button type="button" class="pk-btn small" id="xx-act"><?= plank_header_icon('list', '', 16) ?> Azioni <?= plank_header_icon('chevron-down', '', 14) ?></button>
<div class="pk-selbar" id="xx-selbar" hidden role="region" aria-label="Selezione">
  <span class="pk-selbar-t" aria-live="polite"></span>
  <button type="button" class="pk-btn ghost small" data-pk-sel="loaded">Seleziona tutte le caricate</button>
  <button type="button" class="pk-btn ghost small" data-pk-sel="none">Deseleziona</button>
</div>
<div class="pk-tablewrap"><table class="pk-table pk-sticky" id="xx-table">
  <thead><tr><th class="center"><input type="checkbox" class="pk-selbox" id="xx-all" aria-label="Seleziona le caricate"></th>…</tr></thead>
  <tbody id="xx-rows"><!-- primo blocco: <tr data-id="…"><td class="center"><input type="checkbox" class="pk-selbox"></td>… --></tbody>
</table></div>
<p class="pk-empty" id="xx-empty" hidden>…</p>
<p class="pk-note" id="xx-note"></p>
```

```js
var sel = pkApp.sel({ container: '#xx-rows', all: '#xx-all', bar: '#xx-selbar', table: '#xx-table' });
var list = pkApp.blocks({ url: 'xx_api.php?a=list', target: '#xx-rows', cursor: boot.cursor, more: boot.more,
    params: function () { return filtri(); }, note: '#xx-note', empty: '#xx-empty', sel: sel });
pkApp.actions({ button: '#xx-act', sel: sel, groups: boot.actions,      // gruppi e voci (con can/why) dal catalogo in buttons/
    onRun: function (it) {
        pkApp.api.post('xx_api.php?a=action', { ev: it.id, ids: sel.ids() }).then(function (res) {
            pkApp.toast(res.message, 'ok');
            if (res.reload) { list.reload(null, { keepScroll: true }); }
        }).catch(pkApp.fail);
    } });
```

Stile (`plank_app.css`, solo classi nuove): `.pk-toast` (`.ok`, `.error`, `.busy`), `.pk-spin`, `.pk-appbd` (sotto di lei
`.pk-mhead`, `.pk-mhead.pk-mdrag`, `.pk-mbody`, `.pk-x` delle modali di `pkApp`), `.pk-dragging`, `.pk-dragveil`, `.pk-moved`, `.pk-mframe`, `.pk-frame`, `.pk-frload`, `.pk-dlg`,
`.pk-dlg-t`, `.pk-dbtns`, `.pk-btn.ghost.pk-danger`, `.pk-actbtn`, `.pk-menu` (`.pk-mega`, `.pk-sheet`, `.pk-mi`,
`.pk-mi-l`, `.pk-mi-why`, `.pk-mi-s`, `.pk-mgnav`, `.pk-mg`, `.pk-mh`), `.pk-sheet-bd`, `.pk-more`, `.pk-link` (bottone a
forma di link, sottolineatura puntinata), `.pk-busy`, `tr.pk-on`, `input.pk-selbox`, `.pk-selbar`, `.pk-selbar-t`,
`.pk-stickbar`. In stampa spariscono.

---

## Trappole

| Sintomo | Causa / rimedio |
|---|---|
| Tutto rimpicciolito al 62% | il tema fissa `html { font-size: 10px }`: nei CSS del modulo usare **px**, non `rem` |
| Bottoni in MAIUSCOLO, blu o con sfumature | `.btn`, `.btn-primary`, `.badge`, `.table`, `label`, `h1-h3`, `code`, `pre`, `fieldset/legend` sono già stilati dal tema: ridefinirli **per intero** sotto un contenitore del modulo (es. `.cc-app .btn`), o usare le classi `pk-*` |
| Modale che non si apre | `.modal` / `.modal-backdrop` di Bootstrap sono `display:none` / sfondo nero: usare `.pk-backdrop/.pk-modal` o nomi propri |
| Liste diverse da un'area all'altra | `custom.css` delle aree non è uguale (`.table { border-spacing: 0 1em }` c'è in portman, non ovunque): `table.pk-table` fissa per esteso righe `#cacaca36`, 12px fra le righe, celle 5px, testo 12px, come `deal_pce`. Non ridefinirle nel modulo |
| Due icone in un esito o in un errore | il tondo con la spunta o la X di `pk-msg ok`/`error` e di `pk-toast ok`/`error` lo mette il CSS (`::before`, dal 2026-12-09): nel markup non va un'icona; una riga che ne ha già una sua usa `pk-noicon` (riquadro senza tondo) |
| Icone piene o glifi (Font Awesome, glyphicon, ← → × ↑ ↓) | si usano icone a linea singola: `plank_header_icon('arrow-left')`, `'trash'`, `'plus'`... Nomi disponibili in `plank_icons.php`. **Eccezione**: la matitina a inizio riga delle liste resta quella nativa di PHPRunner, identica a `deal_pce`: `plank_header_edit_link($url, $titolo, $aria)` |
| Input sottolineati senza bordo, radio blu disegnati | il tema stila gli `input[type=text/email/...]` nudi e sostituisce il radio con `::before/::after`: vedi `communications/tnotice/public/assets/app.css` |
| Caret del `select` ripetuto a mosaico | non usare `background:` in forma breve sui `select` (azzera size/repeat del caret del tema) |
| Etichette in corsivo maiuscoletto | `communications/styles/custom/custom.css`: `label { italic; all-small-caps !important }` — è il look legacy dell'area. Non passa ai figli se li si imposta (`label * { font-style: normal; font-variant: normal }`) |
| Bottone disabilitato bianco | tema: `.btn[disabled]:not(:hover) { background:#fff }` (specificità 0,3,0) |
| Menu utente che non si apre | Dropdown di Bootstrap in `loadfirst.js` lo richiude: gestito da `plank_navbar.js` (`stopPropagation` sui soli `data-toggle="dropdown"`) |
| FAB inatteso in alto a destra | non caricare `plank_menu_overlay.js` a mano: lo mette il footer, inline tra i bottoni in basso |
| Contenuto coperto in fondo | i widget del footer sono `position:fixed`: lasciare ~130px sotto (`.pk-wrap` lo fa) |
| Scritture in `$_SESSION` perse | il footer chiude la sessione (`session_write_close`): `plank_header_close()` va in fondo, dopo ogni scrittura (flash, CSRF...) |
| Menu senza voci | sessione non condivisa o `window.__plankUser/__plankLang` mancanti (li mette la navbar) |
| Card KPI o campi filtro altissimi sotto i 920px | `plank_page.css` mette `.pk-kpis`/`.pk-filter` in colonna ma lascia `flex: 1 1 240px` su `.pk-kpi` (e un eventuale `flex-basis` sui `.fld`): in colonna diventa un'altezza. Nel CSS del modulo: `flex: 0 0 auto` sotto i 920px (vedi `hr/jobs/jobs.css`) |
| Stampa con navbar o bottoni del footer | `body * { visibility:hidden }` non basta (alcuni link del tema/footer sono forzati visibili): `display:none` su tutto ciò che non è il documento (vedi `hr/jobs/jobs.css`) |
| Area hr: tabella nuova "inesistente" | l'area hr si connette come `plank_hr` (permessi per tabella): servono i GRANT, altrimenti per lui la tabella non esiste nemmeno in `information_schema` |
| `pkApp`: test che non riesce a cliccare una voce spenta del pannello | le voci spente hanno `aria-disabled="true"` (restano cliccabili per mostrare il motivo): Playwright le considera disabilitate, nei test `click({ force: true })` |
| `pkApp`: clic dei test dentro l'iframe di una modale che va in timeout | con lo zoom al 90% `frameLocator(...).click()` di Playwright non trova il punto giusto: clic vero col mouse alle coordinate calcolate (scala = larghezza dell'iframe sullo schermo / `offsetWidth`). Per l'utente il clic va bene |
| `pkApp`: messaggio a comparsa misurato 20px più in basso | appena mostrato sta ancora salendo (`translateY(20px)` → 0 in 0,2 s): misurarlo dopo 300 ms |
| `pkApp`: «Carica altre» che non si ferma dopo una ricarica | è voluto: se dopo una ricarica la sentinella è già in vista (elenco corto) i blocchi arrivano da soli, fino a 3. `reload()` riporta in vista l'inizio dell'elenco, salvo `{ keepScroll: true }` |

---

## Deploy

La cartella `/header` va pubblicata **alla web-root** (come `/footer`), in locale
`D:\xampp\htdocs\header`, in produzione `/header/`. Una pagina che usa questi file
va pubblicata insieme a `/header` (o dopo). Con la cartella va anche `.htaccess` (file nascosto: controllare che la
copia lo porti); dopo, `https://www.plank.global/header/README.md` deve dare 403 e i CSS/JS 200.

## Come testare

Questa macchina è **dev.plank.global** e il DB `comm` a cui punta è quello di sviluppo:
si testa con i file e il `dbcommon.php` **veri**, così quello che passa qui passa anche
in produzione.

- Da anonimo basta aprire la pagina su `https://dev.plank.global/...` (gira su PHP 7.4.6,
  come la produzione): PHPRunner fa il login ospite e la pagina esce con navbar e footer.
- Da utente: server PHP locale sulla cartella vera
  (`php -S 127.0.0.1:8098 -t D:/xampp/htdocs router.php`) con un router tenuto nello
  scratchpad (quindi inesistente su dev) che espone `/__testlogin?u=<userid>`:
  `chdir` in `plank/`, `require` del suo `include/dbcommon.php` e `Security::loginAs($u, true)`.
  È il login vero di `/plank/login.php` senza password: parte anche `AfterSuccessfulLogin`
  (logo azienda, lingua, permessi). Permessi mancanti all'utente si aggiungono **solo alla
  sessione** (`$_SESSION['UserData']['permissions']`), senza scrivere sul DB.
  `loginAs` non cambia utente se la sessione è già loggata: cancellare i cookie prima.
- Chrome headless (puppeteer-core); bloccare Google Analytics e Clarity.

## Test fatti

**2026-12-09, avvisi a fondo bianco (AV-2)** (banco PHP 7.4 sulla porta 8783, framework vero, utente `admindemo` (DEMO),
Chrome headless, un browser alla volta; niente salvato: HTML messo nella pagina e `pkApp.toast`):
- primo giro, 27 moduli (tutti quelli che usano `/header` tranne `plank/ComponentiEEGAS`, che si apre solo all'utente
  `frontal`), 1920 e 390: messaggi veri della pagina più un blocco di prova sotto la testata (esito, errore con l'elenco,
  esito lungo, `info`, riga dei lavori del modulo), `pkApp.toast` ok ed error, stampa emulata; pagine vecchie con
  `cs_frame.css` e `fees_frame.css`: 6.228 controlli. Trovato e corretto: nella riga dei lavori con i bottoni piccoli sulla
  stessa riga il tondo stava 4,8px sopra il testo (regola `:has()` di `plank_list.css`); il resto erano finestre aperte da
  sole (TempInvoices sul banco) e la testata sopra il bordo della prima riga;
- revisione indipendente (3 revisori, 2 verifiche per segnalazione): confermate la barra della pulizia di
  `plank/sourcing-v2` bianca su bianco, l'icona doppia nei lotti di `fees/fees-v2` Fatture, i messaggi a comparsa propri
  di `plank/rates-v2`, `systems/smartforms` e `plank/ComponentiEEGAS`; in più la regola `:has()` ristretta alle righe con
  un `<span>` prima dei bottoni (tre righe di TempInvoices, BillingReport e Provvisorie di fees convertite), gli errori dei
  dialoghi di cinque moduli e le due classi insieme negli avvisi di PHPRunner; corretti e riprovati;
- secondo giro, gli stessi 27 moduli più Provvisorie e Fatture di fees e i casi delle correzioni: 6.671 controlli su 334
  avvisi; contorno sempre di 2 pixel dello schermo, tondo entro 2px dal centro della prima riga (righe dei lavori entro
  1px); i messaggi a comparsa di rates-v2 e smartforms riprovati da soli (472 controlli: la prova li nascondeva per la
  foto del tondo); `cr-toast` di ComponentiEEGAS provato con i CSS veri in una pagina vuota (6 su 6);
- errori del banco: nessuno nuovo (restano il 404 di Agenda, il 503 di TempInvoices e «e.indexOf is not a function» delle
  pagine vecchie, già noti).

**2026-11-02, `.htaccess`, fuoco della colonna dei filtri, lingua dei campi data, icona `phone`** (banco PHP 7.4 sulla
porta 8151, login `admindemo`, Chrome headless, un browser alla volta):
- `.htaccess`, con curl su `https://dev.plank.global/header/` (Apache vero; prima: `README.md` 200 e i 4 PHP 200 vuoti):
  `README.md`, `.htaccess`, `plank_header.php`, `navbar.php`, `plank_icons.php`, `plank_list.php`, `x.sql`, `x.json`
  403; cartella 403 (già prima); gli 8 CSS/JS 200 anche con un parametro a caso (Cloudflare `MISS`/`DYNAMIC`, quindi
  risposta di Apache); un `.css` inesistente 404. Cercati in tutto `htdocs` (senza `old_htdocs_*`, `*_dev338`,
  `node_modules`) gli indirizzi verso `/header/`: solo `require_once` lato server e i CSS/JS che stampano
  `plank_header.php`, `navbar.php`, `plank_list.php`; nessun PHP o JSON chiamato dal browser;
- pagine `plank/invoices-v2/`, `plank/rates-v2/ee/`, `plank/CreditCheck/`, `plank/Leads/`, `systems/params/`,
  `hr/jobs/`, `communications/scheduler/` col banco, ma con **ogni file di `/header` preso da dev.plank.global**
  (Playwright `route.fetch`, quindi con il `.htaccess` vero): prima e dopo tutte 200, stessi file di `/header`, tutti 200,
  nessun 403/404, 0 errori JS (prima 0), stessi 2 messaggi di console (host esterni bloccati dalla prova);
- fuoco (Leads, Parametri, Comunicazioni pianificate, 1400px): prima `BODY` in tutti i casi (e lo spazio dopo la «×»
  non riapriva niente); dopo: Invio o spazio sulla «×» → «Filtri»; Invio o spazio su «Filtri» → campo `q`; Maiusc+Tab
  dal campo → «×»; clic sulla «×» → «Filtri» e lista ferma (scrollTop 600 → 600); clic su «Filtri» → titolo «Filtri»,
  poi Tab → «Filtra»;
- campi data (fatture, Leads): in italiano «Apri calendario» e «Data non valida: usa gg/mm/aaaa» come prima; con
  `?language=English` prima gli stessi testi italiani, dopo «Open calendar» e «Invalid date: use dd/mm/yyyy» (anche come
  `aria-label` del bottone);
- `phone`: foto a 48, 18 e 15px accanto a `bell`, `mail`, `calendar`, `comment` (stesso spessore e ingombro); scheda
  lead 8841586 di DEMO: le 30 chiamate della storia con `pk-i-phone`, 0 errori JS;
- `php -l` 7.4 di `plank_icons.php`; sintassi ES5 di `plank_list.js` e `plank_date.js`; `/__errors?mod=1` vuoto.

**2026-11-02, `pkApp` (`plank_app.*`)**, PHP 7.4 (`D:\php74_prova`), router di prova con la pagina `/__demoapp` (solo
nello scratchpad), login `admindemo`, Chrome headless (Playwright), un browser:
- avvio dal JSON di `plank_app_script()`: token, lingua, contenitore, icone; `zf()` 0,9 a 1400px e 1 a 390px;
- messaggio a comparsa: verde/rosso/bianco, uno solo alla volta, in basso al centro, dentro il modulo (zoom 0,9);
  durate misurate 3, 6 e 8 s; «Operazione in corso…» dopo 600 ms su una POST lenta e non prima, poi l'esito;
- conferma: Esc/clic fuori = no, OK = sì, velo su tutto lo schermo, rossa con il fuoco su «Annulla»;
  `data-pk-confirm`: «Annulla» blocca, «Elimina» rifà un solo clic; `window.confirm` mai chiamato;
- modale: titolo, sottotitolo, fuoco sul primo campo e intrappolato (Tab e Maiusc+Tab), due livelli (2000/2010) chiusi
  uno alla volta con Esc, fuoco restituito; iframe con il foglio del modulo prima di mostrarsi, anche dopo una
  navigazione interna, titolo dalla pagina, Esc dentro l'iframe, `window.close()`; clic veri del mouse dentro l'iframe
  zoomato arrivano al link giusto;
- pannello «Azioni»: sotto il bottone (4px), gruppi a sinistra senza il gruppo vuoto, voci spente col motivo (selezione,
  permesso), clic su una spenta = motivo, tastiera (frecce, Esc al bottone), voci che si accendono con la selezione a
  pannello aperto, `onRun` con POST e token, distruttiva con conferma rossa, `href` + `frame` nella modale, chiusura con
  clic fuori e scorrimento; a 390px dal basso a tutta larghezza (8–382px), fisarmonica, tocco sul velo;
- selezione: Maiusc+clic, casella di testa intermedia, riga della selezione rosa con l'intestazione ferma sotto,
  «Seleziona tutte le caricate» / «Deseleziona», tenuta fra i blocchi;
- blocchi: 50 → 100 → 150 → 200 da soli scorrendo, poi fermo con «Carica altre» (→ 250, conteggio ripartito); id unici
  e decrescenti, cursore = ultimo id del blocco prima; ricarica col filtro dal primo blocco con il velo e l'elenco
  riportato in vista; fine dell'elenco senza «Carica altre»; elenco vuoto; due ricariche di fila (vince l'ultima); a
  390px con la finestra che scorre;
- API: parametri (array, oggetti, vero/falso), `ok:false`, `timeout`, 404/500 non JSON, rete (messaggio automatico, e
  niente con `quiet`), POST con token nel campo e nell'header, token sbagliato → 403 «pagina scaduta», `FormData`,
  inglese, `fail()` una volta sola, richiesta interrotta senza messaggio; sessione scaduta da 401, da login nell'iframe
  e da rimando a `login.php`: `pk-msg`, messaggio, ricarica dopo ~1,5 s;
- 390px: niente scorrimento laterale (pagina, conferma, iframe).
- rifatto dopo le correzioni dello stesso giorno (fuoco della tastiera su «Carica altre», `refresh()`): 74/74; nello
  stesso giro la prova dell'interfaccia di `plank/Leads` (61/61), che usa `pkApp` per blocchi, modale e messaggi.

**2026-09-26, framework vero (DB dev)**: login di `dzingbec` (bec, admin) e `dzin` (telv)
con `tnotice` aggiunto in sessione. Menu reale dal DB (Acquisition … Bookmarks, sottomenu),
logo azienda reale, linguette laterali, assistente AI, bottoni in basso, versione; menu utente;
ingranaggio lingue (Italiano ↔ English: menu, voci, logo e `lang` cambiano e restano sulle pagine
successive); logout `menu.php?a=logout` → login PHPRunner; confronto con `communications/menu.php`
identico al pixel (altezza, raggio, ombra, font, posizioni di voci/ingranaggio/logo/utente).
Nessun errore JS né PHP. Su dev.plank.global (PHP 7.4.6) la pagina anonima esce con la
navbar nuova senza warning.

**2026-09-25, con stub**: prima tornata con `dbcommon.php` finto e endpoint del menu simulati
(`plank_header_boot`: anonimo → login, senza permesso → `menu.php`, con permesso → 200; area
ricavata a profondità 1 e 3; 390px e hamburger).

## Storico

### 2026-12-29 — avvisi generali di Plank sotto la navbar (`plank_header.php`)
- Le pagine generate mostrano gli avvisi della pagina PHPRunner "Notifiche generiche" (`comm.plank_notifichegeneriche`)
  col pop-up di `/plank/js/cookienotifichegeneriche.js` + `/plank/ck1_ng.php`, caricati da `include/header.php`.
  Le pagine standalone non li caricavano: chi lavorava solo su Fatture (`invoices-v2`) non vedeva l'avviso.
- `plank_header_navbar()` (quindi anche `plank_header_open()`) chiama `plank_header_avvisi()`: subito sotto la navbar,
  in alto al centro, un riquadro per avviso nello stile dei messaggi di errore (`pk-msg error`: fondo bianco, scritta
  blu `#2d2e83`, contorno `red`, tondo rosso con la X), con CSS proprio. Nessun output se non ci sono avvisi.
- Stessa selezione di `ck1_ng.php`: `NOW()` del DB tra `valida_dal` e `valida_al` (in UTC come il DB: la pagina
  di inserimento converte dall'ora dell'utente), azienda vuota = tutti, altrimenti la particella dell'utente.
  `DB::Query` e' silenziosa: errore o tabella assente = nessun avviso, la pagina va avanti.
- Compare a ogni caricamento di pagina; la X lo chiude e per 10 minuti non ricompare in quel browser
  (`localStorage`, chiave per avviso: se il testo cambia ricompare subito). Non compare dentro gli iframe dei popup.
- Il messaggio e' HTML (tag, link, entita'); senza tag gli a capo diventano `<br>`. Lo inserisce il JS con `innerHTML`
  dentro il riquadro: un tag lasciato aperto non rompe la pagina. Opzione `avvisi => false` per non mostrarlo.
- Provato con dati finti (Security e DB simulati) e screenshot di Chrome headless: posizione, stile, HTML, tag aperto,
  testo su due righe, escape della particella nella query.
- Stesso giorno, anche nelle pagine generate (PHPRunner): `/plank/include/header.php` (non e' su GitHub) fa
  `require_once` di questo file e chiama `plank_header_avvisi()`; la riga di `js/cookienotifichegeneriche.js` e'
  commentata (niente piu' pop-up bootstrap-notify ogni 3-5 minuti, `ck1_ng.php` non viene piu' chiamato).
  Li' l'header esce subito dopo `<body>`, prima della navbar: il riquadro si mostra e si posiziona a
  `DOMContentLoaded`. Id del riquadro univoco per richiesta; se nella pagina ne arriva un secondo (popup caricato via
  AJAX) resta il primo. Provato con una pagina finta con l'header prima della navbar e un secondo riquadro.

### 2026-12-09 — avvisi di esito e di errore a fondo bianco (`plank_page.css`, `plank_list.css`, `plank_app.css`)
- Decisione AV-2 di Dario (portale Presidio Contratti v2, RQ-11: «conferma av-2 definitivamente») sulla scelta di Letizia
  (RQ-09: «usa la variante degli avvisi con lo sfondo bianco … come spunta però fai il bianco all'interno e non il blu»);
  Linee guida, versione 2026-12-09, sezioni 2 e 4. Prima: esito bianco su `limegreen` (2,12:1), errore `red` su
  `#fff0f0` (3,61:1).
- `plank_page.css`: `.pk-msg.ok` ed `.error` con fondo bianco, testo `#2d2e83` (11,47:1), contorno
  `calc(2.25px / var(--pk-z, 1))` `limegreen` o `red` (con lo zoom al 90% 2px diventerebbero 1,8 pixel dello schermo e
  Chrome li disegnerebbe da 1), padding con 2px in meno (10px 14px, a sinistra 44px) e il tondo in `::before` (20px, left
  12px, top 10px; SVG in data URI, `limegreen` con la spunta bianca, `red` con la X bianca; posizione, misura e immagine
  con `!important` perché il reset di stampa di Bootstrap `*:before { background:transparent !important }` le
  toglierebbe). `.pk-noicon` = riquadro senza tondo. `info` invariato.
- `plank_list.css`: misure dense (7px 12px, a sinistra 39px; tondo 18px a 11/7px) e la riga dei lavori in coda con i
  bottoni piccoli sulla stessa riga (`:has(> span:first-child ~ .pk-btn.small)`: il testo nel primo `<span>`, alto come
  i bottoni, 18,8px + 5px sopra e sotto, tondo a 12,4px; senza questa regola il tondo stava 4,8px sopra il testo nelle
  righe di `accounting-v2`, `cmor-v2`, `collections-v2`, `interessidimora`, `payments-v2`). Una riga con il testo
  senza `<span>` seguito da un bottone non la prende: il tondo resta in alto (scriverla come riga dei lavori, in flex).
- `plank_app.css`: `.pk-toast.ok` ed `.error` come i riquadri, tondo come primo elemento del flex (20px, 18px da
  telefono), `align-items:flex-start` (accanto alla prima riga quando il testo va a capo).
- Nei moduli (stesso giorno): blocco `.alert-success` / `.alert-danger` uguale nelle 11 copie `assets/xx_frame.css` e
  in `fees/fees-v2/assets/fees_frame.css` (con `html.pk-inframe`); tolte le copie del messaggio a comparsa bianco di
  `plank/invoices-v2` e `plank/digitalcontracts-v2` e le regole che RQ-09 aveva messo solo in `plank/contracts-v2`;
  `plank/invoices-v2` e `plank/rates-v2` (misure dense copiate senza `pk-dense`) con le misure dense del tondo;
  `plank/customers-v2` e `plank/sourcing-v2` con la barra dei lavori su `#f4f4f7` dentro un esito; `fees/fees-v2` senza
  il triangolo nella riga dei lavori non riusciti e nei lotti di Fatture; i messaggi a comparsa propri di
  `plank/rates-v2`, `systems/smartforms` e `plank/ComponentiEEGAS` con lo stesso aspetto; le righe d'errore della coda
  di TempInvoices e BillingReport e i blocchi d'errore della conferma delle Provvisorie di fees in forma di riga dei
  lavori; gli errori dei dialoghi di `accounting-v2`, `cmor-v2`, `collections-v2`, `interessidimora`, `payments-v2`
  diventati `pk-msg error`; nelle copie `*_frame.css` anche `.alert-success.alert-danger` (PHPRunner lascia a volte le
  due classi insieme) con il contorno rosso come la X. Elenco nei README dei moduli, Storico del 9/12.
- Restano con il fondo rosa e la scritta rossa, perché sono elenchi o pillole del modulo e non avvisi: `.iv-batch-err`
  (errori del lavoro a passi di `plank/invoices-v2`), `.rt-progko` (`plank/rates-v2`), `.um-res-box.ko`
  (`plank/UtilityManagement`), le pillole `.dn-out` del registro di `systems/dns`; `.ct-cx-ko` di `plank/contracts-v2`
  passa a `pk-msg error` con RQ-13.
- Da sapere: quando un avviso passa all'altezza delle linguette fisse del footer a sinistra (`#main_newpersnot`,
  `#main_checklist`, 0-44px) queste coprono in parte il tondo (prima coprivano l'inizio del testo): già nel punto (e)
  della sezione 14 delle linee guida. Su www tutto insieme: `/header` e i file dei moduli.

### 2026-11-27 pomeriggio — bottoni-link dentro un messaggio (`plank_list.css`)
- `.pk-dense .pk-msg a` sottolineava e ricolorava **tutti** i link dentro un `pk-msg`, anche quelli con la classe `pk-btn`
  (es. «Log degli errori» nella riga dei lavori di `plank/customers-v2`), che così non sembravano più bottoni (Dario: «le
  linee guida grafiche sono rispettate ? mi sembra che i colori dei pulsanti sono sbagliati»). Ora la regola vale per
  `a:not(.pk-btn)`: i link di testo restano sottolineati, i bottoni restano bottoni. Solo questa riga; da copiare su www con
  gli altri file di `/header` del 2026-11-27.

### 2026-11-27 — `pkApp.upload`, separatore del CSV, icona `arrows-h` (da `plank/customers-v2`)
- Approvati da Dario il 2026-11-27 (Linee Guida versione 2026-11-27, sezione 6): nati in `plank/customers-v2` e portati qui
  perché ogni modulo li usi da un posto solo. **Solo aggiunte**: nessuna funzione esistente cambia, nessun modulo cambia aspetto.
  - `plank_app.js` (versione 1.2): `pkApp.upload(url, fd, o)` (invio con la barra vera e il tempo stimato, `abort()`),
    `pkApp.csvSeps()`, `csvSepField(def)`, `csvSepEl(def, name)`; `plank_app.css`: `.pk-up`, `.pk-csvsep`.
  - `plank_list.php`: `plank_list_csv_seps()`, `plank_list_csv_sep($code, $default)`.
  - `plank_icons.php`: `arrows-h`.
- `plank/customers-v2` li usa al posto delle sue copie (`cs_icon_paths()` vuota, `cs_export.php`, `cs.js` export e import).
- Provato con customers-v2 (Chrome headless, banco PHP 7.4, DEMO, sola lettura): icona nella maschera e da `pkApp.icon`, dialogo
  di Esporta con § scelto di base, CSV scaricato con `|` (67 separatori nell'intestazione, nessun §), invio del file
  dell'import con la barra comune fino all'anteprima; nessun errore in console.
- **Da pubblicare su www** insieme a customers-v2: `plank_app.js`, `plank_app.css`, `plank_list.php`, `plank_icons.php`
  (i moduli già su www non li usano: per loro non cambia niente).

### 2026-11-24 — icone della posta (`reply`, `reply-all`, `forward`, `paperclip`, `inbox`)
- Per la webmail rifatta come area a sé (`communications/webmail-v2`): rispondi, rispondi a tutti e inoltra (frecce curve
  a linea), la graffetta degli allegati di un'e-mail e il vassoio della posta in arrivo, nello stile delle altre (griglia
  24, tratto 1.8). Solo nomi nuovi in `plank_icons.php`: nessun modulo cambia aspetto. Da pubblicare con la webmail.
- Provato con la webmail (Chrome headless, 1400 e 390 px): le icone si vedono nei bottoni della lettura e nelle righe.

### 2026-11-22 — finestre spostabili, clic fuori che non chiude, barra degli strumenti fissa in alto
- Regole approvate dal responsabile il 2026-11-22 (Linee Guida, sezione 6, «Modale» e «Barra degli strumenti fissa in
  alto»), nate in `plank/UtilityManagement` dopo la prova a mano dello switching in 24 ore (proposte in
  `plank/UtilityManagement/docs/proposte_linee_guida_s24.md`). Copia dei file di prima in
  `plank/UtilityManagement/strumenti/legacy_prima_2026-11-22/header/`.
- `plank_app.js` `modal`: **il clic fuori non chiude più** (opzione `outside: true` per il comportamento di prima;
  `noOutside` resta accettato e non serve più; il modulo può ancora cambiare `livello.noOutside`). **La finestra si
  sposta** trascinando la testata (`.pk-mhead.pk-mdrag`; `drag: false` per tenerla ferma): da 721px, mouse, penna e dito,
  parte dopo 3px, sempre tutta dentro la finestra del browser, `transform` in px del modulo (diviso per `zf()`), velo
  `.pk-dragveil` mentre si trascina (l'iframe non prende il puntatore), doppio clic sullo sfondo della testata = al suo
  posto, rientra se la finestra del browser cambia o il contenuto cresce (`ResizeObserver`). **Il testo della testata**
  (titolo e sottotitolo, es. il numero della pratica) si seleziona e si copia: sul testo il cursore del testo e la
  selezione, doppio clic = la parola; si trascina dalla testata fuori dal testo. Da telefono (≤ 720px) resta ferma.
  `confirmBox`: `outside` al posto di `noOutside`; `[data-pk-confirm]`: `data-pk-nooutside` non serve più.
- `plank_app.js` `sel`: con la riga della selezione dentro `.pk-fixbar` niente `pk-stickbar` / `--pk-stick`;
  `blocks` `toTop()`: l'inizio dell'elenco va sotto la barra fissa, non sotto di lei.
- `plank_list.css` / `plank_list.js`: barra degli strumenti fissa in alto (`.pk-fixbar`, `.pk-fixtabs`, `.pk-fixon`,
  `--pk-fixa`, `--pk-fixh`, `--pk-fixgap`, `.pk-fixsu`, `is-stuck`); l'intestazione di `table.pk-sticky` si ferma a
  `var(--pk-fixh, 0px)` (0 come prima senza la barra); `pkList.refit()`.
- **Cambia il comportamento di tutti i moduli che usano `pkApp.modal`** (al 2026-11-22: `plank/Agenda-v2`,
  `BillingReport`, `cmor-v2`, `Company`, `contracts-v2`, `CRMUsers`, `invoices-v2` (le conferme di `pkApp`; i popup
  `iv-backdrop` sono suoi), `Leads`, `TempInvoices`, `UtilityManagement`, `vault-v2`, `communications/AttivaOnlineEditor`,
  `CustomersAreaEditor`, `DistributionLists`, `GenericTemplates`, `TemplateEditor`, `smartbill`, `fees/fees-v2`,
  `powerup/CommercialCosts` e il modello delle linee guida): le loro finestre non si chiudono più con il clic fuori e si
  spostano. La barra fissa cambia solo chi mette `.pk-fixbar` (oggi `plank/UtilityManagement`). `plank/UtilityManagement`
  ha tolto la sua copia (`assets/um_finestre.js`, `pin*` di `um.js`).
- `plank/Leads` (`assets/ld.js`, `popupGuardLoad()`) rimette `noOutside` a `false` sui popup che non sono un modulo da
  compilare: lì il clic fuori chiude ancora (Linee Guida, sezione 14).
- `node --check` di `plank_app.js` e `plank_list.js` (ES5). Chrome headless sul server di prova (PHP 7.4, utente di
  DEMO, solo lettura): elenco EE di `plank/UtilityManagement` a 1920, 1400x700 e 390 (barra ferma, intestazione sotto,
  striscia bianca, ombra, `toTop()`, scheda nel popup e conferma spostabili, clic fuori, testo della testata che si
  seleziona e si copia) e una finestra di `pkApp.modal` su 20 pagine dei moduli sopra: 230 controlli, l'unico KO per 6
  immagini di `/ultrafile` che su dev non ci sono. Da pubblicare insieme a `plank/UtilityManagement` (rilascio dello
  switching in 24 ore).

### 2026-11-18 — icona `qrcode` (authenticator)
- Richiesta di Dario su `plank/vault-v2` (Cassaforte), per il bottone «Registra l'authenticator»: «come icona usa un
  qrcode non una cornetta telefonica». Tre riquadri d'angolo e i moduli in basso a destra, a linea singola come le
  altre (griglia 24×24, tratto 1.8). Solo `plank_icons.php`: **aggiuntiva**, gli altri moduli non cambiano. I nomi
  diventano 64.
- Da pubblicare insieme a `plank/vault-v2`.

### 2026-11-17 — per `plank/invoices-v2`: tre icone, `desc` delle voci di «Azioni», `noOutside` di `confirmBox`
- Dal feedback del 2026-11-16 sulle fatture v2; tutto **aggiuntivo e facoltativo**: gli altri moduli non cambiano.
- `plank_icons.php`: `file-check` (foglio con la spunta = documento generato), `send` (aeroplanino = inviato) per gli
  stati di lavorazione senza colori, `receipt` (scontrino = righe della fattura, così `list` resta solo «dettagli»).
- `plank_app.js` `actions`: voce con `desc` facoltativa → `<span class="pk-mi-d">` sotto il nome (anche a voce spenta,
  sopra il motivo); stile `.pk-menu .pk-mi-d` in `plank_app.css`. Chi non passa `desc` non vede differenze (controllati
  Agenda-v2, BillingReport, CRMUsers, Leads, TempInvoices: nessuno la passa).
- `plank_app.js` `confirmBox`: inoltra `o.noOutside` a `modal` (il clic fuori non chiude); senza l'opzione resta com'era.
- `plank_app.js` `[data-pk-confirm]` (più tardi lo stesso giorno): attributo facoltativo `data-pk-nooutside` → la
  conferma passa `noOutside: true` a `confirmBox`; senza l'attributo resta com'era (nessun modulo lo usa ancora).
- `php -l` 7.4 di `plank_icons.php`, `node --check plank_app.js`. Da pubblicare insieme a `plank/invoices-v2`.

### 2026-11-07 sera — matitina senza il fondo bianco dopo il clic
- Dario, su `plank/CRMUsers`: «il retro della matitina rimane bianco quando ci ho cliccato». Il tema bootstrap dell'area
  (`styles/bootstrap/paper/css/bootstrap-theme.min.css`, `.btn-link:focus { background-color:#fff }`) dava alla matitina e
  alla lentina con il fuoco un fondo bianco, che sulla riga grigia sotto il mouse restava un quadrato bianco (anche dopo la
  chiusura del popup, quando il fuoco torna sulla matitina).
- `plank_page.css`: `td.pk-editcell a.btn-link:focus/:active { background-color:transparent; }`. Vale per tutte le liste
  con la colonna `pk-editcell`; il fuoco da tastiera resta visibile (anello rosa di `.pk-wrap :focus-visible`).

### 2026-11-07 — icona `hierarchy` (organigramma)
- Nata in `plank/CRMUsers` il 2026-11-06 (richiesta di Dario: «per il pulsante della gerarchia usa un'icona di
  rappresentazione gerarchica»), proposta nelle linee guida (sezione 14) e approvata da Dario il 2026-11-07: aggiunta a
  `plank_icons.php` con lo stesso disegno (un riquadro sopra, tre sotto, collegati; 24×24, solo tratto 1.8).
- Nella stessa approvazione: **Esporta** usa `upload` e **Importa** usa `download` (i dati escono da / entrano in Plank);
  i disegni non cambiano, cambia l'uso nei moduli (vedi l'elenco delle icone sopra).
- Solo un'aggiunta: nessuna pagina esistente cambia. `php -l` 7.4 di `plank_icons.php`.

### 2026-11-05 sera — `plank/invoices-v2` usa `pkApp`
- Nessun file di `/header` cambia: `plank/invoices-v2` carica `plank_app.css` e `plank_app.js` (con `plank_list.php` per
  `plank_app_css()` / `plank_app_script()`) e usa `pkApp.api`, `toast`, `fail`, `login`, `confirmBox`, `data-pk-confirm` e
  `actions` (pannello «Azioni» con le voci spente e il motivo). Provato su dev con admindemo, demo_1 e da telefono.

### 2026-11-05 — icone delle utility, del Canone TV e degli stati del pagamento
- Richiesta di Dario sulle fatture (`plank/invoices-v2`): «disegna delle single line icon per le utility. icone anche per
  status pagamento», «sul canone rai rimetti l'icona». Aggiunte a `plank_icons.php`, stesso disegno delle altre (24×24,
  solo tratto 1.8, angoli tondi; `half` è l'unica con metà cerchio pieno):
  - utility, come le immagini delle pagine generate (`plank/images/*.svg`): `plug` (EE), `flame` (GAS), `gauge` (REMI),
    `globe` (CONN), `hand` (SERV), `box` (PROD), `cart` (ACC), `bolt-cycle` (EEUP); TEL usa `phone`;
  - `tv` (Canone TV, al posto di `television_green/red/yellow.png`);
  - stati del pagamento: `half` (saldo parziale), `pause` (sospensione richiesta), `ban` (sospensione eseguita); il saldo
    totale usa `check`.
- Solo aggiunte: nessuna pagina esistente cambia. Linee guida: versione 2026-11-05 (sezioni 3 e 7, esempio `110`).

### 2026-11-02 sera — `.htaccess`, fuoco della colonna dei filtri, lingua dei campi data, icona `phone`
- Approvate dall'utente (lavoro su `plank/Leads`) quattro delle cose trovate nella revisione di `pkApp` (vedi sotto):
  - nuovo `.htaccess`: dal web 403 per `README.md` e ogni file non statico (estensioni come `modello-modulo`, più
    `tgz`, `tar`, `dist`, `map`), per i quattro PHP che si includono soltanto e per i file nascosti; `Options -Indexes`.
    CSS, JS, immagini e font restano liberi; nessuna pagina chiama dal browser un PHP o un JSON di `/header`;
  - `plank_list.js`: chiudendo o riaprendo la colonna dei filtri il fuoco non cade più sul `BODY` (vedi «Fuoco» nella
    sezione della colonna dei filtri). Le fatture (`plank/invoices-v2`) hanno la loro copia in `iv.js` e non cambiano;
  - `plank_date.js`: suggerimento del bottone e messaggio di data/mese non valido in inglese nelle pagine in inglese
    («Open calendar»), con la lingua della pagina; il bottone ha anche l'`aria-label`;
  - `plank_icons.php`: icona `phone` (cornetta), usata dalla storia della scheda lead di `plank/Leads` per le chiamate
    al posto di `bell`. Nuova sezione «Icone» con tutti i nomi.
- Chi è toccato: chi usa `plank_list.*` (`systems/params`, `communications/scheduler`, `plank/Leads`) cambia solo nel
  fuoco; chi usa i campi data (fatture, listini, `plank/Leads`, `communications/webroom`, `plank/repository-v2`,
  `portman/tradingreport-v2`...) cambia solo in inglese. Provato: vedi «Test fatti».
- Resta aperto: da telefono i campi `.w-m` della colonna dei filtri restano a 136px.
- Da pubblicare insieme a `plank/Leads`: `.htaccess` (nuovo), `plank_list.js`, `plank_date.js`, `plank_icons.php`,
  questo README.

### 2026-11-02 — aiuti JS comuni `pkApp` (`plank_app.js`, `plank_app.css`)
- Decisione dell'utente per il modulo `plank/Leads`: «JS comune in /header». Api, messaggio a comparsa, conferma,
  modale, pannello «Azioni», blocchi keyset e selezione erano copiati in ogni modulo (`iv.js`, `rt.js`, `ck.js`): ora
  sono in `/header/plank_app.js` (un oggetto globale, `window.pkApp`) con lo stile in `plank_app.css`; in
  `plank_list.php` le nuove `plank_app_css()` e `plank_app_script($opts)`. Documentazione: «Aiuti JS comuni» sopra.
- Solo aggiunte: file nuovi, classi nuove, due funzioni PHP nuove. Nessuna funzione o classe che c'era cambia; nessun
  modulo esistente li include (fatture, listini e Credit Check restano con le loro copie).
- Provato col framework vero (PHP 7.4, login `admindemo`, dev) su una pagina di prova fuori da htdocs con la cornice
  vera (navbar, footer, `plank_list.*`) e un'API finta, Chrome headless a 1400 e 390 px: 74 controlli passati, nessun
  errore JS, nessun warning PHP di `/header`. Vedi «Test fatti».
- Dopo la revisione del modulo `plank/Leads`, nello stesso giorno: «Carica altre» non si disabilita più durante il
  caricamento (`aria-disabled`, il clic si ignora: un bottone disabilitato perde il fuoco); con il fuoco della tastiera
  sul bottone niente blocchi da soli; se il bottone sparisce il fuoco va alla prima riga arrivata; nuovo
  `blocks().refresh()` per quando cambia il contenitore che scorre; `reload()` riporta in vista l'inizio dell'elenco
  (`keepScroll` per non farlo); `onRows` solo per le righe arrivate dall'API. Prove rifatte: 74/74.
- Trovati e **non** corretti (servono l'approvazione, valgono per tutti i moduli; Linee Guida, sezione 14): questo
  `README.md` si scarica da dev senza login (`/header` non ha un `.htaccess`); manca un'icona `phone` in
  `plank_icons.php`; la colonna dei filtri perde il fuoco della tastiera quando si chiude e si riapre (`plank_list.js`);
  il suggerimento dei campi data resta in italiano nelle pagine in inglese (`plank_date.js`); da telefono i campi `.w-m`
  della colonna dei filtri restano a 136px.
- Da pubblicare insieme al primo modulo che li usa (`plank/Leads`): `plank_app.js`, `plank_app.css`, `plank_list.php`,
  questo README.

### 2026-10-29 sera — colonna dei filtri sempre a tutta altezza
- Richiesta dell'utente (lavorando su `communications/scheduler`): "se c'è la colonna laterale del filtro deve sempre
  essere a tutta altezza, non così solo un pezzo quando provo a ridimensionarla".
- `plank_list.js`: nuova `fitMain()`, chiamata da `fit()`.
  - Nelle pagine elenco che scorrono (più di 720px) dà a `.pk-main` un'altezza minima uguale all'area visibile
    sotto la cima di filtri ed elenco, meno il fondo e il footer, divisa per lo zoom (`--pk-z`). Con poche righe o
    nessuna, colonna bianca e maniglia arrivano in fondo; con tante righe restano alte quanto l'elenco.
  - Si ricalcola anche quando cambiano messaggi e testata sopra (ResizeObserver). In stampa l'altezza si toglie.
- Provato in Chrome headless (PHP 7.4, framework vero) su `communications/scheduler` (elenco vuoto, Esecuzioni,
  1400 e 1920px, prima e dopo aver trascinato la maniglia) e su `systems/params` (blocchi; elenco lungo, dove la
  colonna resta alta quanto l'elenco, 11.503px).
  - Fondo della colonna a 1px dal fondo dell'area; maniglia alta quanto filtri + elenco; nessuno scorrimento in più
    con poche righe; nessun errore JS.

### 2026-10-29 — colonna dei filtri e misure delle fatture per tutti; lentina nativa
- Richieste dell'utente (lavorando su `systems/params`): "usa la modalità con colonna laterale come invoices. e
  segnala nelle linee guida da usarsi sempre", "anche le dimensioni codificale sempre come per invoices",
  "l'icona da usare per vederli non è l'occhio bensì la lentina".
- Nuovi `plank_list.css`, `plank_list.js`, `plank_list.php`: le regole di `plank/invoices-v2/assets/iv.css` e
  `iv.js` (densità al 90%, scorrimento sotto la navbar, colonna dei filtri con maniglia, «×» e «Filtri»,
  contenuto fermo se ci sta, campi a griglia con container query, card chiusa da telefono, intestazione ferma)
  con le classi `pk-*`. Sono file nuovi e classi nuove: le pagine che non li includono non cambiano. Le fatture,
  i listini e il Credit Check restano con le loro copie.
- `plank_icons.php`: `plank_header_view_link()`, la lentina del `view_link` delle liste generate.
- Provato con `systems/params` (primo utilizzatore) col framework vero, 1400 e 390 px.

### 2026-10-27 — stati ok / warn / ko con i colori dei pallini legacy
- `plank_page.css`: `pk-tag ok` (pieno `limegreen`, testo bianco), `pk-tag warn` (giallo `#eede43`,
  testo blu), `pk-tag ko` (pieno `red`, testo bianco) per gli stati che hanno un esito tecnico
  (invio, pagamento, importazione, verifica), con i colori di `puntogreen / puntoyellow /
  puntored.png` delle pagine generate. Richiesta dell'utente sulle fatture: «usa gli stessi colori
  per i badge degli stati… come la vecchia. quando serve il verde limegreen, quando serve rosso
  red». `done | wip | todo | off` restano per gli stati del ciclo di vita (bozza, generata,
  archiviato). Linee guida: sezioni 1, 2, 3, 12 e 13.
- Chi è toccato: nessuna pagina esistente cambia (classi nuove); le usa `plank/invoices-v2`.

### 2026-10-27 — navbar da telefono come le pagine generate
- Richiesta (lavorando su `plank/invoices-v2`): «devi correggere anche come si vede il menù in modalità cellulare».
- Da telefono (≤767px) le pagine generate mostrano a menu chiuso solo logo e hamburger: ingranaggio delle lingue,
  cella del login e utente compaiono aprendo il menu (lo fa il runner). In `navbar.php` solo la cella del menu aveva
  `data-mobile-controlled data-mobile-hidden`, quindi ingranaggio e utente restavano sempre aperti, ognuno su una
  riga: navbar alta 178px invece di 42px. Ora le tre celle di destra hanno gli stessi attributi: l'hamburger di
  `plank_navbar.js` le apre e chiude insieme al menu, come nel legacy (misurato contro `plank_fatture_list.php` a
  390px). Da 768px in su gli attributi non hanno effetto: desktop invariato.
- Vale per tutti i moduli che usano `/header`: da pubblicare insieme a `plank/invoices-v2` (o prima).
- Poi («quando non è espanso dovrebbe occupare solo una riga»): con le chiamate vere la navbar chiusa aveva ancora
  una seconda riga, il logo dell'azienda che il footer (`footer/sections/company-logo.php`) aggiunge accanto
  all'utente come `#logoazienda`. Da telefono ora si vede solo a menu aperto: `plank_navbar.js` mette `.pk-nav-open`
  sulla navbar quando l'hamburger la apre e `plank_navbar.css` mostra il logo solo lì. Navbar chiusa 43px con 13 voci
  e logo reali; desktop invariato (logo a destra come prima). File: `navbar.php`, `plank_navbar.css`, `plank_navbar.js`.

### 2026-10-23 — icone grip, undo, redo, chart, sparkle; calendario a linea
- Aggiunte a `plank_icons.php` per `systems/smartforms` (maniglia per trascinare le domande, annulla/ripeti,
  analisi, assistente AI), con lo stesso disegno: 24×24, solo tratto 1.8. La maniglia `grip` è fatta di
  cerchietti di raggio 1 (col tratto 1.8 diventano punti pieni, come `more` e `list`).
- `plank_date.js`: il bottone dei campi data usa l'icona a linea `calendar` (SVG in linea, 15px) al posto di
  `fa fa-calendar`, come chiedeva l'allineamento aperto del 2026-10-09. Chi lo usa (`plank/repository-v2`,
  `communications/webroom`) stila il bottone `.pk-date-btn` e non l'`<i>` interno: l'icona prende il colore del
  bottone; cambia solo il disegno.
- Da pubblicare insieme a `systems/smartforms`.
- Più tardi lo stesso giorno: icona `bell`, per gli avvisi per email delle compilazioni (`systems/smartforms`).

### 2026-10-09 — icone play, video, mail
- Aggiunte a `plank_icons.php` per `communications/webroom` (clip dei video, registrazioni, invio del
  resoconto), con lo stesso disegno: 24×24, solo tratto 1.8. Nessuna classe cambiata: gli altri moduli
  non sono toccati.
- Notato: il bottone dei campi data di `plank_date.js` usa ancora `fa fa-calendar` (Font Awesome),
  contro la regola delle icone a linea. Da sostituire con `calendar` di `plank_icons.php` quando si
  torna su `/header` (verificare prima i moduli che usano `input.pk-date`).

### 2026-10-06 — liste come deal_pce, stati, icone a linea singola
- Richieste dell'utente lavorando su `hr/jobs`: "le righe sono diverse da quelle di
  dealmag_pce_dashboard.php", "il bordo della lista non ha senso", "si usano single line icon",
  "lo stile di plank è generalmente senza bordi", verde `limegreen` e rosso `red`, stati in
  rosa, blu o grigio. Raccolte nelle Linee Guida Grafica Plank (vedi sopra).
- `plank_page.css`:
  - `table.pk-table` uguale alle liste di `deal_pce`, misurate sulla pagina vera: tutte le righe
    `#cacaca36` (prima alternate `#cacaca36` / `#f9f9f9`), raggio 10px, 12px fra le righe, celle
    5px, testo 12px, intestazioni `#666` in grassetto. In `deal_pce` le stesse misure vengono dal
    tema di portman; qui sono scritte per esteso perché le altre aree hanno un altro `custom.css`;
  - stati `pk-tag done | wip | todo | off` (blu pieno, blu chiaro, rosa, grigio);
  - messaggi: `pk-msg ok` pieno `limegreen` con testo bianco, `error` `red` su `#fff0f0`, nuovo
    `info` (blu);
  - `.pk-i` (icone); data non valida sottolineata in `red`;
  - la matitina a inizio riga: per un momento era un'icona a linea (`a.pk-edit`). L'utente: "la
    matitina non è quella di /dealmag_pce_dashboard.php". Ora c'è `plank_header_edit_link()`
    in `plank_icons.php`, con lo stesso markup di `deal_pce` (`btn-link glyphicon
    glyphicon-pencil`, `type="button"`, `data-gridlink`). Misurata identica: glifo ✏, 12px,
    `#444`, cella 22px. `a.pk-edit` tolta;
  - colonne `center` (conteggi brevi, versioni) accanto a `left` (testi); importi e quantità a
    destra come prima;
  - `pk-tabs`: linguette a barra segmentata senza bordi, prese da `hr/jobs` (in `deal_pce` sono
    pillole bordate, `dp-cp-tab`: per la regola "senza bordi" vale questa).
- Nuovo `plank_icons.php` (incluso da `plank_header.php`): 34 icone a linea singola, griglia
  24×24, tratto 1.8 `currentColor`, disegni di `plank/repository-v2` più frecce e spunta. SVG in
  linea, senza sprite, così non si scontra con lo sprite `i-*` di repository-v2.
- Chi è toccato: delle classi cambiate (`pk-table`, `pk-tag`, `pk-msg`) si serve solo
  `hr/jobs`, verificato cercandole nei moduli che usano `/header`. tnotice e repository-v2 usano
  `pk-wrap` e i campi data, con classi proprie per il resto; l'unico effetto su repository-v2 è la
  sottolineatura in `red` di una data non valida (prima `#c0392b`). `portman/deal_pce` ha la sua
  copia in `lib/` e non cambia.
- Da pubblicare insieme a `hr/jobs`: `plank_header.php`, `plank_icons.php` (nuovo),
  `plank_page.css`, questo README.

### 2026-09-26 — navbar identica al legacy, test col framework vero
- Test rifatti con `dbcommon.php` e login veri su questa macchina (dev.plank.global, DB dev) al
  posto dello stub: il confronto con `communications/menu.php` ha trovato 3 differenze, corrette:
  - logo: ora `getProjectLogo(lingua)` del progetto (con gli URL relativi riportati all'area), non
    un `plank.svg` fisso: in inglese communications usa `plank.png`, più stretto di 15px;
  - nome sul pulsante: `$_SESSION["UserName"]` (nome visualizzato, es. "Zingaretti") invece dello userid;
  - ingranaggio ⚙ delle lingue (`list_options`) e cella vuota `loginform_login`, che mancavano.
  Voci del menu utente da `mlang_message()` (prima testi fissi "Dati utente"/"Esci").
- `plank_navbar.css`: nel gruppo di destra solo il primo elemento prende `margin-left:auto`
  (con l'ingranaggio il logo azienda finiva a metà).
- Esito: posizioni identiche al pixel; vedi "Test fatti".

### 2026-09-25 — creazione
- Estratti da `portman/deal_pce/lib` e resi indipendenti dall'area: navbar (markup in
  `navbar.php`, CSS e JS inline spostati in file statici), footer, `plank_page.css`,
  `plank_date.js`. Nuovi: rilevamento automatico dell'area da `dbcommon.php`,
  `plank_header_boot()`, logout generico via `menu.php?a=logout`, voce "Cambia password"
  opzionale, asset versionati con `?v=<mtime>`.
- `portman/deal_pce` **non** è stato migrato: continua a usare la sua `lib/`.
  Per passarlo a `/header`: in `lib/plank_page.php` usare `plank_header_open()` /
  `plank_header_close()` al posto di `plank_navbar.php` / `plank_footer.php` (e di
  `lib/plank_page.css`, `lib/plank_date.js`), poi ritestare le pagine del modulo.
