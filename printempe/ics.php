<?php
declare(strict_types=1);

ini_set('display_errors', '0');

define('PROGRAMO_SERVER', true);
require __DIR__ . '/php/kalendaro.php';

header('Content-Type: text/calendar; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');
header('X-Content-Type-Options: nosniff');

try {
    $raw = file_get_contents(__DIR__ . '/config.json');
    if ($raw === false) {
        throw new RuntimeException('Nelegebla agordo.');
    }
    $config = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    $url = $config['ics_url'] ?? null;
    if (!is_string($url)) {
        throw new RuntimeException('Nevalida kalendara adreso.');
    }
    echo fetch_calendar($url);
} catch (Throwable $error) {
    // Ne publikigu servilajn detalojn aŭ kalendarajn URL-adresojn.
    error_log('Programo ICS: ' . $error->getMessage());
    http_response_code(502);
    echo "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Programo//ICS Proxy Error//EO\r\nEND:VCALENDAR\r\n";
}
