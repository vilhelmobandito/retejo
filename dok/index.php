<?php

// Ŝargi la komunajn funkciojn
require_once __DIR__ . '/publikigilo/dokumentoj.php';

// Dosierujo de la Markdown-dokumentoj
$dosierujo = __DIR__ . '/dokumentoj';

// Defaŭltaj agordoj
$agordoj = [
    'nelistigitaj' => [],
];

// Legi la agordodosieron
$agordodosiero = __DIR__ . '/config.json';

if (is_file($agordodosiero)) {
    $enhavo = file_get_contents($agordodosiero);

    if ($enhavo === false) {
        http_response_code(500);
        exit('Ne eblas legi la agordodosieron.');
    }

    $config = json_decode($enhavo, true);

    if (!is_array($config)) {
        http_response_code(500);
        exit('Nevalida agordodosiero.');
    }

    $agordoj = array_replace($agordoj, $config);
}

// Kontroli la liston de nelistigitaj dokumentoj
if (!is_array($agordoj['nelistigitaj'])) {
    http_response_code(500);
    exit('Nevalida listo de nelistigitaj dokumentoj.');
}

// Generi la dokumenttitolon laŭ la dokumentnomo
function riceviTitolon(string $nomo): string
{
    $nomo = str_replace(['-', '_'], ' ', $nomo);

    return ucfirst($nomo);
}

// Elekti la propran bildsimbolon de la dokumento, se ĝi ekzistas
function riceviListanBildsimbolon(string $vojo, string $nomo): string
{
    if (is_dir($vojo . '/favicon')) {
        $dosieroj = [
            'favicon.svg',
            'favicon.ico',
            'android-chrome-192.png',
            'android-chrome-512.png',
            'apple-touch-icon-120.png',
            'apple-touch-icon-180.png',
        ];

        foreach ($dosieroj as $dosiero) {
            if (is_file($vojo . '/favicon/' . $dosiero)) {
                return '/dokumentoj/' . rawurlencode($nomo) . '/favicon/' . $dosiero;
            }
        }
    }

    return '/favicon/favicon.svg';
}

// Kolekti ĉiujn dokumentojn
$dokumentoj = [];

foreach (scandir($dosierujo) ?: [] as $ero) {
    // Preterlasi kaŝitajn dosierojn kaj dosierujojn
    if (str_starts_with($ero, '.')) {
        continue;
    }

    $vojo = $dosierujo . '/' . $ero;

    // Determini la dokumentnomon
    if (is_dir($vojo)) {
        $nomo = $ero;
    } elseif (is_file($vojo) && str_ends_with($ero, '.md')) {
        $nomo = pathinfo($ero, PATHINFO_FILENAME);
    } else {
        continue;
    }

    // Preterlasi nelistigitajn dokumentojn
    if (in_array($nomo, $agordoj['nelistigitaj'], true)) {
        continue;
    }

    // Kontroli la validecon de la dokumento
    $dokumento = riceviDokumenton($nomo);

    if ($dokumento === null) {
        continue;
    }

    $dokumentoj[] = [
        'bildsimbolo' => riceviListanBildsimbolon($vojo, $nomo),
        'titolo' => riceviTitolon($nomo),
        'ligilo' => '/' . rawurlencode($nomo),
    ];
}

// Ordigi la dokumentojn laŭ titolo
usort($dokumentoj, function ($a, $b) {
    return strnatcasecmp($a['titolo'], $b['titolo']);
});

?>
<!doctype html>
<html lang="eo" data-temo="hela">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>Dokumentoj</title>

    <link
        rel="icon"
        href="/favicon/favicon.svg"
        type="image/svg+xml" />
    <link
        rel="icon"
        href="/favicon/favicon.ico"
        sizes="any"
        type="image/x-icon" />
    <link
        rel="icon"
        type="image/png"
        sizes="192x192"
        href="/favicon/android-chrome-192.png" />
    <link
        rel="icon"
        type="image/png"
        sizes="512x512"
        href="/favicon/android-chrome-512.png" />
    <link
        rel="apple-touch-icon"
        sizes="120x120"
        href="/favicon/apple-touch-icon-120.png" />
    <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/favicon/apple-touch-icon-180.png" />

    <script>
        // Apliku la temon antaŭ ol la paĝo pentriĝas
        (function() {
            var konservita = localStorage.getItem("temo");
            var preferasMalhela = window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches;
            var temo = konservita || (preferasMalhela ? "malhela" : "hela");
            document.documentElement.setAttribute("data-temo", temo);
        })();
    </script>

    <link rel="stylesheet" href="/stilo.css" />
</head>

<body>
    <button id="theme-toggle" aria-label="Ŝanĝi koloron"></button>

    <main id="enhavo">
        <h1>Dokumentoj</h1>

        <p>Dokumentoj publikigitaj per Publikigilo.</p>

        <?php if (empty($dokumentoj)): ?>

            <p>Nuntempe ne estas disponeblaj dokumentoj.</p>

        <?php else: ?>

            <ul class="dokumentolisto" role="list">
                <?php foreach ($dokumentoj as $dokumento): ?>
                    <li>
                        <img
                            src="<?= htmlspecialchars($dokumento['bildsimbolo'], ENT_QUOTES, 'UTF-8') ?>"
                            alt="" />
                        <a
                            href="<?= $dokumento['ligilo'] ?>"
                            target="_blank"
                            rel="noopener noreferrer">
                            <?= htmlspecialchars($dokumento['titolo'], ENT_QUOTES, 'UTF-8') ?>
                        </a>
                    </li>
                <?php endforeach; ?>
            </ul>

        <?php endif; ?>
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

    <script src="/publikigilo/js/temo.js"></script>
    <script src="/publikigilo/js/fontkodo.js" defer></script>
</body>

</html>
