<?php
declare(strict_types=1);
define('PROGRAMO_INSTALLATION', true);
require __DIR__ . '/php/instalo.php';

installation_public_headers('application/manifest+json; charset=utf-8');
try {
    $config = installation_config();
    $language = in_array($config['frontend_language'] ?? null, ['eo', 'en', 'es', 'de'], true)
        ? $config['frontend_language'] : 'eo';
    $name = is_string($config['event_name'] ?? null) && trim($config['event_name']) !== ''
        ? trim($config['event_name']) : 'Programo';
    $manifest = [
        'name' => $name,
        'short_name' => $name,
        'lang' => $language,
        'id' => './',
        'start_url' => './',
        'scope' => './',
        'display' => 'standalone',
        'background_color' => '#dadcde',
        'theme_color' => '#dadcde',
        'icons' => [],
    ];
    foreach (['192', '512'] as $size) {
        $manifest['icons'][] = [
            'src' => installation_icon_url($size, $config['icon_version']),
            'sizes' => $size . 'x' . $size,
            'type' => 'image/png',
        ];
    }
    echo json_encode($manifest, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
} catch (Throwable $error) {
    error_log('Programo manifest: ' . $error->getMessage());
    http_response_code(503);
    echo '{}';
}
