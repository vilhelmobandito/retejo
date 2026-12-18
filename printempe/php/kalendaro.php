<?php
declare(strict_types=1);

if (!defined('PROGRAMO_SERVER')) {
    http_response_code(404);
    exit;
}

// Publikaj HTTPS-kalendaroj: neniu uzantnomo, pasvorto, privata IP aŭ alia protokolo.
function calendar_url(string $value): array
{
    if (strlen($value) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $value)
        || !filter_var($value, FILTER_VALIDATE_URL)) {
        throw new InvalidArgumentException('Nevalida kalendara adreso.');
    }
    $parts = parse_url($value);
    if (!is_array($parts) || strtolower($parts['scheme'] ?? '') !== 'https'
        || isset($parts['user']) || isset($parts['pass']) || isset($parts['fragment'])
        || (isset($parts['port']) && $parts['port'] !== 443)) {
        throw new InvalidArgumentException('Nevalida kalendara adreso.');
    }
    $host = strtolower($parts['host'] ?? '');
    // Nur plenaj DNS-nomoj; ne rektaj IP-adresoj aŭ alternativaj nombroformoj.
    if (strlen($host) > 253
        || !preg_match('/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/D', $host)
        || filter_var($host, FILTER_VALIDATE_IP)) {
        throw new InvalidArgumentException('Nevalida kalendara gastiganto.');
    }
    $path = $parts['path'] ?? '/';
    if ($path === '') {
        $path = '/';
    }
    $canonical = 'https://' . $host . $path;
    if (isset($parts['query'])) {
        $canonical .= '?' . $parts['query'];
    }
    return ['url' => $canonical, 'host' => $host];
}

// Solvi kaj fiksi publikan IPv4-adreson antaŭ ĉiu peto, ankaŭ post redirekto.
function public_calendar_ips(string $host): array
{
    $ips = @gethostbynamel($host);
    if (!is_array($ips) || $ips === []) {
        throw new RuntimeException('La gastiganto ne havas disponeblan publikan IPv4-adreson.');
    }
    foreach ($ips as $ip) {
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_GLOBAL_RANGE)
            || (int) explode('.', $ip)[0] >= 224) {
            throw new RuntimeException('Nedisponebla publika kalendara gastiganto.');
        }
    }
    return array_values(array_unique($ips));
}

function fetch_calendar(string $url): string
{
    if (!extension_loaded('curl')) {
        throw new RuntimeException('Mankas la PHP-etendaĵo cURL.');
    }
    $deadline = microtime(true) + 22;
    $maxBytes = 16 * 1024 * 1024;
    for ($hop = 0; $hop < 4; $hop++) {
        $target = calendar_url($url);
        $ips = public_calendar_ips($target['host']);
        $remaining = (int) floor(($deadline - microtime(true)) * 1000);
        if ($remaining <= 0) {
            throw new RuntimeException('La kalendara peto tro daŭris.');
        }
        $curl = curl_init($target['url']);
        if ($curl === false) {
            throw new RuntimeException('Ne eblis komenci la kalendaran peton.');
        }
        $body = '';
        $options = [
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_PROXY => '',
            CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4,
            CURLOPT_RESOLVE => [$target['host'] . ':443:' . implode(',', $ips)],
            CURLOPT_CONNECTTIMEOUT_MS => min(5000, $remaining),
            CURLOPT_TIMEOUT_MS => $remaining,
            CURLOPT_HTTPHEADER => ['Accept: text/calendar, application/octet-stream, */*;q=0.1'],
            CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'Programo/1.0',
            CURLOPT_WRITEFUNCTION => static function ($handle, string $chunk) use (&$body, $maxBytes): int {
                if (strlen($body) + strlen($chunk) > $maxBytes) {
                    return 0;
                }
                $body .= $chunk;
                return strlen($chunk);
            },
        ];
        if (defined('CURLOPT_PROTOCOLS_STR')) {
            $options[CURLOPT_PROTOCOLS_STR] = 'https';
        } else {
            $options[CURLOPT_PROTOCOLS] = CURLPROTO_HTTPS;
        }
        if (!curl_setopt_array($curl, $options)) {
            throw new RuntimeException('Ne eblis agordi la kalendaran peton.');
        }
        $result = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $next = curl_getinfo($curl, CURLINFO_REDIRECT_URL);
        // Ne necesas curl_close(): la objekto liberiĝas aŭtomate en PHP 8.
        unset($curl);
        if ($result === false) {
            throw new RuntimeException('Ne eblis elŝuti la kalendaron.');
        }
        if (in_array($status, [301, 302, 303, 307, 308], true) && is_string($next) && $next !== '') {
            $url = $next;
            continue;
        }
        if ($status !== 200 || !preg_match('/^(?:\xEF\xBB\xBF)?[ \t\r\n]*BEGIN:VCALENDAR(?:\r?\n|\r)/i', $body)) {
            throw new RuntimeException('La respondo ne estas valida ICS-kalendaro.');
        }
        return $body;
    }
    throw new RuntimeException('Tro multaj redirektoj.');
}
