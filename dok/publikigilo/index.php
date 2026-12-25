<!doctype html>
<?php

// Nomo de la petita dokumento
$dokumento = $_GET['dokumento'] ?? '';

// Kontroli la dokumentnomon
if (
  !is_string($dokumento) ||
  !preg_match('/\A[\p{L}\p{N}_-]+\z/u', $dokumento)
) {
  http_response_code(404);
  exit('Dokumento ne trovita.');
}

// Kontroli ĉu la Markdown-dosiero ekzistas
$radiko = dirname(__DIR__);
$dosiero = $radiko . '/dokumentoj/' . $dokumento . '.md';

if (!is_file($dosiero)) {
  http_response_code(404);
  exit('Dokumento ne trovita.');
}

// Publika adreso de la Markdown-dosiero
$markdown = '/dokumentoj/' . rawurlencode($dokumento) . '.md';

// Elekti propran aŭ defaŭltan favikonon
function favicon(string $nomo): string
{
  global $radiko, $dokumento;

  $propra = $radiko . '/favicon/' . $dokumento . '/' . $nomo;

  if (is_file($propra)) {
    return '/favicon/' . rawurlencode($dokumento) . '/' . $nomo;
  }

  return '/favicon/default/' . $nomo;
}

?>
<html lang="eo" data-temo="hela">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title></title>
  <link
    rel="icon"
    href="<?= favicon('favicon.svg') ?>"
    type="image/svg+xml" />
  <link
    rel="icon"
    href="<?= favicon('favicon.ico') ?>"
    sizes="any"
    type="image/x-icon" />
  <link
    rel="icon"
    type="image/png"
    sizes="192x192"
    href="<?= favicon('android-chrome-192.png') ?>" />
  <link
    rel="icon"
    type="image/png"
    sizes="512x512"
    href="<?= favicon('android-chrome-512.png') ?>" />
  <link
    rel="apple-touch-icon"
    sizes="120x120"
    href="<?= favicon('apple-touch-icon-120.png') ?>" />
  <link
    rel="apple-touch-icon"
    sizes="180x180"
    href="<?= favicon('apple-touch-icon-180.png') ?>" />
  <script>
    // Apliku la temon antaŭ ol la paĝo pentriĝas (evitas fulmon)
    (function() {
      var konservita = localStorage.getItem("temo");
      var preferasMalhela = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      var temo = konservita || (preferasMalhela ? "malhela" : "hela");
      document.documentElement.setAttribute("data-temo", temo);
    })();
  </script>
  <link rel="stylesheet" href="/publikigilo/stilo.css" />
</head>

<body>
  <a
    id="download-md"
    href="<?= $markdown ?>"
    download
    aria-label="Elŝuti la originalan Markdown-dosieron"
    title="Elŝuti la originalan Markdown-dosieron">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  </a>
  <button id="theme-toggle" aria-label="Ŝanĝi koloron"></button>
  <main id="enhavo">
    <p>Ŝargante la dokumenton…</p>
  </main>
  <footer id="piedlinio">
    <p>
      Teĥnika realigo: © 2026 Vilhelmo Badino<br />
      Libera programaro laŭ la
      <a
        href="https://www.gnu.org/licenses/agpl-3.0.html"
        target="_blank"
        rel="noopener noreferrer">AGPL v3+</a>
      ·
      <a
        id="fontkodo"
        href="https://github.com/vilhelmobandito/retejo"
        target="_blank"
        rel="noopener noreferrer">Fontkodo</a>
    </p>
  </footer>

  <script src="/publikigilo/js/showdown.js"></script>
  <script src="/publikigilo/js/md-konvertilo.js"></script>
  <script src="/publikigilo/js/temo.js"></script>
  <script src="/publikigilo/js/fontkodo.js" defer></script>
</body>

</html>