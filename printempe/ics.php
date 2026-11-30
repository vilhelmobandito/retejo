<?php
// ================================
// --- PROXY ICS POR KALENDARA SERVO
// ================================

// Publika URL de la kalendaro (nur legado)
$config = json_decode(file_get_contents(__DIR__ . '/config.json'), true);
$ICS_URL = $config['ics_url'];

// Ĝustaj kaplinioj
header("Content-Type: text/calendar; charset=utf-8");
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");

// Elŝuti kaj re-sendigi la ICS
$ics = @file_get_contents($ICS_URL);

if ($ics === false) {
    http_response_code(502);
    echo "BEGIN:VCALENDAR\r\n";
    echo "VERSION:2.0\r\n";
    echo "PRODID:-//Programo//ICS Proxy Error//EO\r\n";
    echo "BEGIN:VEVENT\r\n";
    echo "SUMMARY:Eraro ŝarĝante la kalendaron\r\n";
    echo "DESCRIPTION:Ne povis konekti al Nextcloud\r\n";
    echo "DTSTART:19700101T000000Z\r\n";
    echo "DTEND:19700101T010000Z\r\n";
    echo "END:VEVENT\r\n";
    echo "END:VCALENDAR\r\n";
    exit;
}

echo $ics;
