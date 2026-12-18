<?php
declare(strict_types=1);

if (!defined('PROGRAMO_ADMIN')) {
    http_response_code(404);
    exit;
}

const CATEGORY_PATH = __DIR__ . '/../kategorioj.json';
const CATEGORY_MAX_BYTES = 524288;

function valid_category_color(mixed $value): bool
{
    return is_string($value) && preg_match('/^#[a-f0-9]{6}$/iD', $value) === 1;
}

function clean_category_palette(mixed $value): array
{
    if (!is_array($value) || !valid_category_color($value['background'] ?? null)
        || !array_key_exists('text', $value)
        || ($value['text'] !== null && !valid_category_color($value['text']))) {
        throw new InvalidArgumentException('Nevalida koloro.');
    }
    return ['background' => $value['background'], 'text' => $value['text']];
}

function clean_category_string(mixed $value): string
{
    if (!is_string($value)) {
        throw new InvalidArgumentException('Nevalida teksto.');
    }
    $value = preg_replace('/^\s+|\s+$/u', '', $value);
    if ($value === null || !preg_match('/^[^\p{Cc}]{1,120}$/uD', $value)) {
        throw new InvalidArgumentException('Nevalida teksto.');
    }
    return $value;
}

// Kontrolu la saman strukturon uzatan de la publika kalendaro.
function clean_category_config(mixed $value): array
{
    if (!is_array($value) || !is_array($value['all_day'] ?? null)
        || !is_array($value['categories'] ?? null)
        || !array_is_list($value['categories']) || count($value['categories']) > 200) {
        throw new InvalidArgumentException('Nevalida kategoriaro.');
    }
    $allDay = $value['all_day'];
    $result = [
        'all_day' => [
            'light' => clean_category_palette($allDay['light'] ?? null),
            'dark' => clean_category_palette($allDay['dark'] ?? null),
        ],
        'categories' => [],
    ];
    foreach ($value['categories'] as $category) {
        if (!is_array($category) || !is_array($category['prefixes'] ?? null)
            || !array_is_list($category['prefixes'])
            || count($category['prefixes']) < 1 || count($category['prefixes']) > 50
            || !is_bool($category['always_visible'] ?? null)) {
            throw new InvalidArgumentException('Nevalida kategorio.');
        }
        $result['categories'][] = [
            'name' => clean_category_string($category['name'] ?? null),
            'prefixes' => array_map('clean_category_string', $category['prefixes']),
            'light' => clean_category_palette($category['light'] ?? null),
            'dark' => clean_category_palette($category['dark'] ?? null),
            'always_visible' => $category['always_visible'],
        ];
    }
    return $result;
}

function category_snapshot(): array
{
    if (is_link(CATEGORY_PATH) || !is_file(CATEGORY_PATH) || !is_readable(CATEGORY_PATH)) {
        throw new RuntimeException('Nelegebla kategoriaro.');
    }
    $raw = file_get_contents(CATEGORY_PATH, false, null, 0, CATEGORY_MAX_BYTES + 1);
    if ($raw === false || strlen($raw) > CATEGORY_MAX_BYTES) {
        throw new RuntimeException('Nelegebla kategoriaro.');
    }
    return [
        'config' => clean_category_config(json_decode($raw, true, 64, JSON_THROW_ON_ERROR)),
        'revision' => hash('sha256', $raw),
        'original' => json_decode($raw, true, 64, JSON_THROW_ON_ERROR),
    ];
}

function write_public_categories(array $config): void
{
    $dir = realpath(dirname(CATEGORY_PATH));
    if ($dir === false) {
        throw new RuntimeException('Nevalida agordodosierujo.');
    }
    $tmp = tempnam($dir, '.kategorioj-');
    if ($tmp === false || dirname($tmp) !== $dir) {
        if (is_string($tmp) && is_file($tmp)) {
            unlink($tmp);
        }
        throw new RuntimeException('Ne eblis krei provizoran dosieron.');
    }
    try {
        $json = json_encode($config, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE
            | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) . "\n";
        if (strlen($json) > CATEGORY_MAX_BYTES || file_put_contents($tmp, $json) !== strlen($json)
            || !chmod($tmp, 0644) || is_link(CATEGORY_PATH) || !rename($tmp, CATEGORY_PATH)) {
            throw new RuntimeException('Ne eblis konservi la kategoriojn.');
        }
    } finally {
        if (is_file($tmp)) {
            unlink($tmp);
        }
    }
}

function update_categories(array $config, string $revision): string
{
    global $privateDirectory, $currentAccount;
    return with_lock($privateDirectory, function (string $d) use ($config, $revision, $currentAccount): string {
        if (account_by_version(accounts($d), $currentAccount['version'] ?? null) === null) {
            return 'signed_out';
        }
        $snapshot = category_snapshot();
        if (!hash_equals($snapshot['revision'], $revision)) {
            return 'conflict';
        }
        if ($config !== $snapshot['config']) {
            // Konservu unu antaŭan version, ekster la publika dosierujo.
            write_json($d . '/kategorioj-previous.json', $snapshot['original']);
            write_public_categories($config);
        }
        return 'saved';
    });
}
