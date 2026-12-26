<?php

// Ricevi la informojn pri dokumento
function riceviDokumenton(string $nomo): ?array
{
    // Kontroli la dokumentnomon
    if (!preg_match('/\A[\p{L}\p{N}_-]+\z/u', $nomo)) {
        return null;
    }

    $radiko = dirname(__DIR__);
    $dosierujo = $radiko . '/dokumentoj';
    $dosiero = $dosierujo . '/' . $nomo . '.md';
    $subdosierujo = $dosierujo . '/' . $nomo;

    $estasDosiero = is_file($dosiero);
    $estasDosierujo = is_dir($subdosierujo);

    // Rifuzu ambiguajn aŭ neekzistantajn dokumentojn
    if ($estasDosiero === $estasDosierujo) {
        return null;
    }

    // Memstara Markdown-dosiero
    if ($estasDosiero) {
        if (!is_readable($dosiero)) {
            return null;
        }

        return [
            'nomo' => $nomo,
            'vojo' => $dosiero,
            'markdown' => '/dokumentoj/' . rawurlencode($nomo) . '.md',
            'favicon' => null,
        ];
    }

    // Serĉi Markdown-dosierojn en la subdosierujo
    $enhavo = scandir($subdosierujo);

    if ($enhavo === false) {
        return null;
    }

    $dosieroj = [];

    foreach ($enhavo as $ero) {
        if (
            preg_match('/\.md\z/i', $ero)
            && is_file($subdosierujo . '/' . $ero)
        ) {
            $dosieroj[] = $ero;
        }
    }

    // La dosierujo devas enhavi precize unu Markdown-dosieron
    if (count($dosieroj) !== 1) {
        return null;
    }

    $dosiernomo = $dosieroj[0];
    $vojo = $subdosierujo . '/' . $dosiernomo;

    if (!is_readable($vojo)) {
        return null;
    }

    $bazo = '/dokumentoj/' . rawurlencode($nomo) . '/';

    return [
        'nomo' => $nomo,
        'vojo' => $vojo,
        'markdown' => $bazo . rawurlencode($dosiernomo),
        'favicon' => $bazo . 'favicon/',
    ];
}
