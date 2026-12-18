<?php
declare(strict_types=1);

if (!defined('PROGRAMO_INSTALLATION')) {
    http_response_code(404);
    exit;
}

// Ĉiu instalado uzas sian propran nomon kaj privatan dosierujon.
function installation_root(): string
{
    return dirname(__DIR__);
}

function installation_namespace(): string
{
    $name = basename(installation_root());
    return preg_match('/^[a-z0-9][a-z0-9_-]{0,80}$/iD', $name)
        ? $name : 'programo-' . hash('sha256', $name);
}

function installation_private_dir(): string
{
    return dirname(installation_root(), 2) . '/' . basename(installation_root()) . '-private';
}

function installation_icon_path(): string
{
    return installation_private_dir() . '/bildsimbolo.json';
}

function installation_icon_version(): string
{
    $path = installation_icon_path();
    if (is_link(installation_private_dir()) || is_link($path) || !is_file($path)) {
        return 'original';
    }
    return @hash_file('sha256', $path) ?: 'original';
}

function installation_config(): array
{
    $raw = file_get_contents(installation_root() . '/config.json');
    if ($raw === false) {
        throw new RuntimeException('Nelegebla agordo.');
    }
    $config = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    if (!is_array($config) || array_is_list($config)) {
        throw new RuntimeException('Nevalida agordo.');
    }
    $config['storage_namespace'] = installation_namespace();
    $config['icon_version'] = installation_icon_version();
    return $config;
}

function installation_source_default(): string
{
    return 'https://github.com/vilhelmobandito/retejo';
}

function installation_icon_url(string $kind, string $version = ''): string
{
    return 'favicon.php?size=' . rawurlencode($kind)
        . ($version !== '' ? '&v=' . rawurlencode($version) : '');
}

function installation_public_headers(string $mime): void
{
    header('Content-Type: ' . $mime);
    header('Cache-Control: no-cache, must-revalidate');
    header('X-Content-Type-Options: nosniff');
}

function installation_icons(): array
{
    return [
        'svg' => ['favicon.svg', 'image/svg+xml'],
        'ico' => ['favicon.ico', 'image/x-icon'],
        '192' => ['android-chrome-192.png', 'image/png'],
        '512' => ['android-chrome-512.png', 'image/png'],
        '120' => ['apple-touch-icon-120.png', 'image/png'],
        '180' => ['apple-touch-icon-180.png', 'image/png'],
    ];
}
