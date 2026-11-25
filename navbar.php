<?php
/*
 * /header/navbar.php — markup della navbar legacy (incluso da plank_header_navbar()).
 * ---------------------------------------------------------------------------
 * Stesso markup del blocco supertop di templates/_global_menu.htm delle aree
 * PHPRunner: nav.navbar.navbar-default[data-location="supertop"], ul.r-menu
 * (riempito da /plank/Start/Menu/plank_menu_navbar.js) e blocco utente
 * username_button. Il pulsante della mappa-menu NON e' qui: lo aggiunge il
 * footer centralizzato, inline nel gruppo dei bottoni in basso a destra.
 *
 * Variabili dal chiamante: $nav (array preparato da plank_header_navbar()).
 * Non includere direttamente.
 * ------------------------------------------------------------------------- */

if (!isset($nav) || !is_array($nav)) { return; }

$__h = 'plank_header_h';
?>
<!-- ===== navbar Plank (markup + CSS delle pagine legacy) — /header/navbar.php ===== -->
<div class="r-topbar-page">
  <div data-menu-width="full" class="r-topheader" data-resize-name="topbar" data-body-align="center">
    <nav class="navbar navbar-default" data-location="supertop" id="form_supertop_1" data-makeup="topbar" data-pageid="1">
      <span data-cellId="supertop_c1" data-pageid="1" class="r-align-left navbar-header" data-itemid="logo">
        <a data-itemtype="logo" data-itemid="logo" data-pageid="1" class="navbar-brand" href="<?= $__h($nav['home']) ?>">
          <?= $nav['logo'] /* getProjectLogo() dell'area: HTML del progetto, gia' pronto */ ?>
        </a>
        <button data-pageid="1" type="button" class="navbar-toggle collapsed" data-runner-toggle="collapse" data-target="[data-mobile-controlled]">
          <span class="sr-only">Toggle navigation</span>
          <span class="icon-bar"></span>
        </button>
      </span>
      <span data-cellId="supertop_c1" data-pageid="1" class="r-align-left navbar-collapse" data-itemtype="menu" data-itemid="menu" data-mobile-controlled data-mobile-hidden>
        <ul data-itemtype="menu" data-itemid="menu" data-pageid="1" class="r-menu nav navbar-nav" data-menulevel="1"></ul>
      </span>
<?php if ($nav['languages']): ?>
      <span class="navbar-form r-align-right navbar-collapse" data-cellId="supertop_c2" data-pageid="1" data-itemid="list_options" data-topcell-item-type="list_options" data-mobile-controlled data-mobile-hidden>
        <span data-itemtype="list_options" data-itemid="list_options" data-pageid="1" data-small data-button-item>
          <span class="dropdown">
            <button type="button" title="" class="btn btn-default dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
              <span class="glyphicon glyphicon-cog"></span>
              <span class="caret"></span>
            </button>
            <ul class="dropdown-menu">
<?php foreach ($nav['languages'] as $__lang => $__label): ?>
              <li><a href="<?= $__h(plank_header_lang_url($__lang)) ?>" data-lang="<?= $__h($__lang) ?>" class="rnr-langlink"><?= $__h($__label) ?></a></li>
<?php endforeach; ?>
            </ul>
          </span>
        </span>
      </span>
<?php endif; ?>
      <!-- cella del login ospite: vuota per l'utente loggato, come nel legacy (ne tiene la spaziatura) -->
      <span class="navbar-form r-align-right navbar-collapse" data-cellId="supertop_c2" data-pageid="1" data-itemid="loginform_login" data-topcell-item-type="loginform_login" data-mobile-controlled data-mobile-hidden></span>
      <span class="navbar-form r-align-right navbar-collapse" data-cellId="supertop_c2" data-pageid="1" data-itemid="username_button" data-topcell-item-type="username_button" data-mobile-controlled data-mobile-hidden>
        <span data-itemtype="username_button" data-itemid="username_button" data-pageid="1" data-small data-button-item>
          <span class="dropdown">
            <button type="button" title="" class="btn btn-default dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
              <span class="glyphicon glyphicon-user"></span>
              <?= $__h($nav['username']) ?>
              <span class="caret"></span>
            </button>
            <ul class="dropdown-menu">
              <li data-itemtype="userinfo_link" data-itemid="userinfo_link" data-pageid="1" data-small>
                <a href="<?= $__h($nav['userinfo']) ?>" title=""><?= $__h($nav['lbUserInfo']) ?></a>
              </li>
              <li data-itemtype="logout_link" data-itemid="logout_link" data-pageid="1" data-small>
                <a href="<?= $__h($nav['logout']) ?>" title=""><?= $__h($nav['lbLogout']) ?></a>
              </li>
<?php if ($nav['changepwd'] !== ''): ?>
              <li data-itemtype="changepassword_link" data-itemid="changepassword_link" data-pageid="1" data-small>
                <a href="<?= $__h($nav['changepwd']) ?>" title=""><?= $__h($nav['lbPwd']) ?></a>
              </li>
<?php endif; ?>
            </ul>
          </span>
        </span>
      </span>
    </nav>
  </div>
</div>
<script>
window.__plankLang = <?= $nav['isIta'] ? "'it'" : "'en'" ?>;
window.__plankUser = <?= json_encode((string)$nav['userkey']) ?>;
</script>
<script src="<?= $__h(plank_header_asset($nav['area'] . 'include/loadfirst.js')) ?>"></script>
<script src="/plank/Start/Menu/plank_menu_navbar.js" defer></script>
<script src="<?= $__h(plank_header_asset(PLANK_HEADER_URL . 'plank_navbar.js')) ?>"></script>
<!-- ================================================== /navbar Plank ======= -->
