<?php
/*
 * /header/plank_icons.php — icone Plank a linea singola per le pagine standalone.
 * ---------------------------------------------------------------------------
 * Griglia 24x24, solo tratto (fill none, stroke currentColor, spessore 1.8, estremi
 * e angoli arrotondati): il colore lo da' il testo intorno. Disegni presi da
 * plank/repository-v2 (templates/partials/icons.php), piu' frecce e spunta.
 * SVG in linea, senza sprite: funziona in qualunque punto della pagina (anche in un
 * <template> clonato dal JS) e non si scontra con gli id dello sprite di repository-v2.
 *
 *   echo plank_header_icon('pencil');                 // 18px
 *   echo plank_header_icon('trash', 'xx-danger', 16);  // classe in piu', 16px
 *
 * Stile in /header/plank_page.css (.pk-i). Incluso da plank_header.php.
 * Tutto PHP 7.4 compatibile (produzione).
 * ------------------------------------------------------------------------- */

/** Disegni (contenuto dell'<svg>, viewBox 0 0 24 24). */
function plank_header_icon_paths()
{
    return array(
        'pencil'       => '<path d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
        'trash'        => '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12.5A1.5 1.5 0 0 0 8 21h8a1.5 1.5 0 0 0 1.5-1.5l1-12.5M9 7V4.5h6V7"/>',
        'plus'         => '<path d="M12 5v14M5 12h14"/>',
        'x'            => '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
        'check'        => '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
        'chevron'      => '<path d="m9.5 6 6 6-6 6"/>',
        'chevron-down' => '<path d="m6 9.5 6 6 6-6"/>',
        'arrow-up'     => '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
        'arrow-down'   => '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
        'arrow-left'   => '<path d="M19 12H5M10.5 6.5 5 12l5.5 5.5"/>',
        'arrow-right'  => '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
        'search'       => '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
        'filter'       => '<path d="M4 5.5h16l-6 7.5v5l-4 1.5v-6.5z"/>',
        'eye'          => '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
        'user'         => '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
        'users'        => '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
        'building'     => '<path d="M4.5 20.5V5A1.5 1.5 0 0 1 6 3.5h7.5A1.5 1.5 0 0 1 15 5v15.5M15 9h3.5a1.5 1.5 0 0 1 1.5 1.5v10M8 7.5h3.5M8 11.5h3.5M8 15.5h3.5M2.5 20.5h19"/>',
        'calendar'     => '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M16 3v4M8 3v4M3.5 10h17"/>',
        'clock'        => '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
        'file'         => '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/>',
        'folder'       => '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/>',
        'archive'      => '<rect x="3" y="4" width="18" height="4.5" rx="1.2"/><path d="M5 8.5v9.5A2 2 0 0 0 7 20h10a2 2 0 0 0 2-2V8.5M10 12.5h4"/>',
        'upload'       => '<path d="M12 15.5V4M7.5 8.5 12 4l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
        'download'     => '<path d="M12 4v11.5M7.5 11 12 15.5 16.5 11M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
        'sync'         => '<path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3M4.5 12a7.5 7.5 0 0 1 12.8-5.3"/><path d="M17.5 3.5v3.3h-3.3M6.5 20.5v-3.3h3.3"/>',
        'lock'         => '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
        'link'         => '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.2-1.2"/>',
        'external'     => '<path d="M14 4.5h5.5V10M19.5 4.5 11 13"/><path d="M17 13.5v4.5a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8.5A1.5 1.5 0 0 1 6 7h4.5"/>',
        'copy'         => '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
        'comment'      => '<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z"/><path d="M8 10h8M8 13h5"/>',
        'info'         => '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.5h.01"/>',
        'alert'        => '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17h.01"/>',
        'more'         => '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
        'list'         => '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
        // 2026-10-09, communications/webroom: video, clip, report
        'play'         => '<path d="M8 5.5v13l10.5-6.5z"/>',
        'video'        => '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10.5 5-3v9l-5-3z"/>',
        'mail'         => '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
        // 2026-10-23, systems/smartforms: maniglia per trascinare, annulla/ripeti, grafico, AI, avvisi
        'grip'         => '<circle cx="9" cy="6.5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="17.5" r="1"/><circle cx="15" cy="6.5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="17.5" r="1"/>',
        'undo'         => '<path d="M9.5 14.5 4.5 9.5l5-5"/><path d="M4.5 9.5h10a5 5 0 0 1 0 10H11"/>',
        'redo'         => '<path d="m14.5 14.5 5-5-5-5"/><path d="M19.5 9.5h-10a5 5 0 0 0 0 10H13"/>',
        'chart'        => '<path d="M4 20h16"/><path d="M7.5 16.5v-5M12 16.5V6.5M16.5 16.5v-8"/>',
        'sparkle'      => '<path d="M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5z"/><path d="M18.5 15.5c.25 1.6 1 2.35 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.15 2.25-.9 2.5-2.5z"/>',
        'bell'         => '<path d="M6 9a6 6 0 0 1 12 0c0 5.5 2.2 7.5 2.2 7.5H3.8S6 14.5 6 9z"/><path d="M10.2 20a2 2 0 0 0 3.6 0"/>',
        // 2026-11-02, plank/Leads: chiamate (cornetta, auricolare in alto a sinistra)
        'phone'        => '<path d="M5.6 3.8h2.5a1.4 1.4 0 0 1 1.37 1.1l.6 2.7a1.4 1.4 0 0 1-.4 1.33L8.3 10.3a12.5 12.5 0 0 0 5.4 5.4l1.37-1.37a1.4 1.4 0 0 1 1.33-.4l2.7.6a1.4 1.4 0 0 1 1.1 1.37v2.5a1.6 1.6 0 0 1-1.75 1.6A15.5 15.5 0 0 1 4 5.55 1.6 1.6 0 0 1 5.6 3.8z"/>',
        // codice QR = registrare o usare un authenticator (plank/vault-v2, 2026-11-18): tre riquadri d'angolo e i moduli in basso a destra
        'qrcode'       => '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><path d="M14 14h2.6v2.6M19.6 14v.01M14 19.6v.01M17.2 19.6h2.4V17"/>',
        // 2026-11-02, plank/Leads: vista a colonne (kanban, colonne appese in alto), preferito, passo da fare
        'board'        => '<rect x="3.5" y="4" width="4.5" height="13" rx="1.2"/><rect x="9.75" y="4" width="4.5" height="8.5" rx="1.2"/><rect x="16" y="4" width="4.5" height="16" rx="1.2"/>',
        'star'         => '<path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
        'flag'         => '<path d="M5.5 21V4.5"/><path d="M5.5 4.5h12l-2.5 4.25 2.5 4.25h-12"/>',
        // 2026-11-05, plank/invoices-v2 (richiesta di Dario): le utility come nelle pagine generate (spina = EE,
        // fiamma = GAS, cornetta = TEL con 'phone', manometro = REMI, globo = CONN, mano = SERV, scatola = PROD,
        // carrello = ACC, frecce in cerchio con la saetta = EEUP), il televisore del Canone TV, gli stati del pagamento
        // (spunta con 'check', cerchio pieno a meta' = parziale, pausa = sospensione richiesta, divieto = sospensione eseguita)
        'plug'         => '<path d="M9 3.5v3.5M15 3.5v3.5"/><path d="M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 16v2a2.5 2.5 0 0 0 2.5 2.5H17"/>',
        'flame'        => '<path d="M12 20.8c-3.6 0-6.3-2.5-6.3-6 0-3.1 2-4.8 3.4-6.9.3 1.5 1 2.5 2 3.1.2-3.2 1.6-5.6 3.9-7.2-.2 2.9 1 4.5 2.2 6.2.9 1.3 1.1 2.5 1.1 4.6 0 3.6-2.6 6.2-6.3 6.2z"/><path d="M12 20.8c-1.5 0-2.6-1.1-2.6-2.6 0-1.6 1.2-2.5 2-3.8.8 1.1 3.2 2.1 3.2 3.8 0 1.5-1.1 2.6-2.6 2.6z"/>',
        'gauge'        => '<path d="M4.3 17.5a8.5 8.5 0 1 1 15.4 0z"/><path d="M12 14.2l3.6-4.4"/><circle cx="12" cy="14.6" r="1.2"/><path d="M12 6.4v1.4M6.9 8.6l1 1M17.1 8.6l-1 1"/>',
        'globe'        => '<circle cx="12" cy="12" r="8.5"/><path d="M4.4 8.5h15.2M4.4 15.5h15.2"/><path d="M12 3.5c2.2 2.3 3.3 5.1 3.3 8.5s-1.1 6.2-3.3 8.5c-2.2-2.3-3.3-5.1-3.3-8.5s1.1-6.2 3.3-8.5z"/>',
        'hand'         => '<circle cx="14.5" cy="6.8" r="2.8"/><path d="M3.5 12.5v8"/><path d="M3.5 13.8h2.6l3.6 1.6h3.4a1.6 1.6 0 0 1 0 3.2H9.6"/><path d="M13 18.6h3.3l4.1-3.3a1.6 1.6 0 0 0-2.1-2.4l-2.8 2.2"/>',
        'box'          => '<path d="M12 3.2 20 7.6v8.8L12 20.8 4 16.4V7.6z"/><path d="M4 7.6l8 4.4 8-4.4"/><path d="M12 12v8.8"/>',
        'cart'         => '<path d="M3 4.5h2.4l2.3 10.3a1.2 1.2 0 0 0 1.2.9h8.4a1.2 1.2 0 0 0 1.2-.9L20.2 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
        'bolt-cycle'   => '<path d="M19.6 10A8 8 0 0 0 5.8 7.2"/><path d="M4.4 14a8 8 0 0 0 13.8 2.8"/><path d="M5.4 3.6v3.8h3.8"/><path d="M18.6 20.4v-3.8h-3.8"/><path d="M12.9 8.2l-2.5 4h3.3l-2.5 4"/>',
        'tv'           => '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8.5 3.5 12 7l3.5-3.5"/><path d="M9 21.5h6"/>',
        'half'         => '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
        'pause'        => '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>',
        'ban'          => '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
        // 2026-11-07, plank/CRMUsers (proposta approvata da Dario): gerarchia = organigramma (un riquadro sopra, tre sotto)
        'hierarchy'    => '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="2.5" y="16" width="5" height="5" rx="1.5"/><rect x="9.5" y="16" width="5" height="5" rx="1.5"/><rect x="16.5" y="16" width="5" height="5" rx="1.5"/><path d="M12 8v8M5 16v-3.5h14V16"/>',
        // 2026-11-17, plank/invoices-v2 (feedback 2.3 e 2.10): stati di lavorazione senza colori (foglio con la spunta =
        // GENERATA, aeroplanino = INVIO OK) e scontrino = righe della fattura (cosi' 'list' resta solo «dettagli»)
        'file-check'   => '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/><path d="m9 14.5 2 2 4-4"/>',
        'send'         => '<path d="M20.5 3.5 3.5 10.6l6.8 2.6 2.6 6.8z"/><path d="m20.5 3.5-10.2 9.7"/>',
        'receipt'      => '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
        // 2026-11-24, communications/webmail-v2: rispondi, rispondi a tutti, inoltra (frecce curve), graffetta = allegato
        // di un'e-mail ('file' resta il documento), vassoio = posta in arrivo ('mail' resta la busta che scrive)
        'reply'        => '<path d="M9.5 7 4.5 12l5 5"/><path d="M4.5 12H14a5.5 5.5 0 0 1 5.5 5.5V19"/>',
        'reply-all'    => '<path d="M8 7 3 12l5 5"/><path d="M12.5 7l-5 5 5 5"/><path d="M7.5 12H15a5.5 5.5 0 0 1 5.5 5.5V19"/>',
        'forward'      => '<path d="m14.5 7 5 5-5 5"/><path d="M19.5 12H10a5.5 5.5 0 0 0-5.5 5.5V19"/>',
        'paperclip'    => '<path d="m19.5 11.5-7.8 7.8a4.8 4.8 0 0 1-6.8-6.8l8.2-8.2a3.2 3.2 0 0 1 4.5 4.5l-8.2 8.2a1.6 1.6 0 0 1-2.3-2.3l7.5-7.5"/>',
        'inbox'        => '<path d="M3.5 13.5 6 5.5h12l2.5 8v5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M3.5 13.5h5l1.5 2.5h4l1.5-2.5h5"/>',
        // 2026-11-27, plank/customers-v2 (approvata da Dario): freccia orizzontale a due punte = copia un valore sui record
        // collegati (il ⇔ della pagina vecchia dei clienti), Linee Guida sezione 6 «Copia sui record collegati»
        'arrows-h'     => '<path d="M3.5 12h17M7.5 8 3.5 12l4 4M16.5 8l4 4-4 4"/>',
    );
}

/**
 * Matitina di modifica a inizio riga delle liste: UNICA eccezione alle icone a linea.
 * E' quella nativa delle liste PHPRunner e di portman/deal_pce (lib/plank_grid.php,
 * plank_edit_link): glifo ✏ di Glyphicons Halflings, 12px, #444, stesso markup, cosi' e'
 * identica in tutta Plank. Va nella cella <td class="pk-editcell">.
 * $title: testo del tooltip (nella lingua dell'utente); $label: aria-label (es. "Modifica Legal").
 */
function plank_header_edit_link($url, $title = 'Edit', $label = '')
{
    $h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };
    return '<a class="btn-link glyphicon glyphicon-pencil" href="' . $h($url) . '" title="' . $h($title) . '"'
        . ($label !== '' ? ' aria-label="' . $h($label) . '"' : '') . ' type="button" data-gridlink></a>';
}

/**
 * Lentina per VEDERE una riga delle liste (in sola lettura), gemella della matitina e come lei nativa delle liste
 * PHPRunner (templates *_list.htm, view_link: glifo della lente di Glyphicons Halflings, btn-link 12px #444). Nella
 * stessa cella <td class="pk-editcell">, sulle righe che l'utente non puo' modificare (dove c'e' la matitina non serve).
 */
function plank_header_view_link($url, $title = 'View', $label = '')
{
    $h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };
    return '<a class="btn-link glyphicon glyphicon-search" href="' . $h($url) . '" title="' . $h($title) . '"'
        . ($label !== '' ? ' aria-label="' . $h($label) . '"' : '') . ' type="button" data-gridlink></a>';
}

/**
 * Icona come SVG in linea, decorativa (aria-hidden): il significato lo porta il testo
 * del bottone o il suo aria-label. Nome sconosciuto = stringa vuota.
 */
function plank_header_icon($name, $class = '', $size = 18)
{
    $paths = plank_header_icon_paths();
    if (!isset($paths[$name])) { return ''; }
    $size = (int)$size > 0 ? (int)$size : 18;
    $cls = 'pk-i pk-i-' . $name . ($class !== '' ? ' ' . htmlspecialchars((string)$class, ENT_QUOTES, 'UTF-8') : '');
    return '<svg class="' . $cls . '" width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
        . ' stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
        . $paths[$name] . '</svg>';
}
