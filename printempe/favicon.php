<?php
declare(strict_types=1);
define('PROGRAMO_INSTALLATION', true);
require __DIR__ . '/php/instalo.php';

$icons = installation_icons();
$kind = $_GET['size'] ?? 'ico';
if (!is_string($kind) || !isset($icons[$kind])) {
    http_response_code(404);
    exit;
}
[$filename, $mime] = $icons[$kind];
installation_public_headers($mime);
// La SVG estas aŭ la originala fidata dosiero, aŭ nia propra PNG-envolvaĵo.
header("Content-Security-Policy: default-src 'none'; img-src data:; sandbox");
$data = null;
$path = installation_icon_path();
if (!is_link(installation_private_dir()) && !is_link($path) && is_file($path)) {
    try {
        $raw = file_get_contents($path, false, null, 0, 4 * 1024 * 1024 + 1);
        if ($raw === false || strlen($raw) > 4 * 1024 * 1024) {
            throw new RuntimeException('Nevalida bildsimbolo.');
        }
        $saved = json_decode($raw, true, 16, JSON_THROW_ON_ERROR);
        $key = $kind === 'svg' ? '512' : $kind;
        $data = is_string($saved[$key] ?? null) ? base64_decode($saved[$key], true) : false;
        if ($data === false || $data === '') {
            throw new RuntimeException('Nevalida bildsimbolo.');
        }
        if ($kind === 'svg') {
            $data = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 512 512">'
                . '<image width="512" height="512" xlink:href="data:image/png;base64,'
                . base64_encode($data) . '"/></svg>';
        }
    } catch (Throwable $error) {
        error_log('Programo favicon: ' . $error->getMessage());
        $data = null;
    }
}
if ($data === null) {
    $data = @file_get_contents(__DIR__ . '/favicon/' . $filename);
}
if (!is_string($data)) {
    http_response_code(404);
    exit;
}
echo $data;
