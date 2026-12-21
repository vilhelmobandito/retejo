<?php
declare(strict_types=1);

if (!defined('PROGRAMO_ADMIN')) {
    http_response_code(404);
    exit;
}

define('PROGRAMO_SERVER', true);
require dirname(__DIR__) . '/php/kalendaro.php';

const CONFIG_PATH = __DIR__ . '/../config.json';
const LANGUAGE_CODES = ['eo', 'en', 'es', 'de'];
const CONFIG_FIELDS = [
    'event_name', 'ics_url', 'event_timezone', 'event_start', 'event_end',
    'refresh_seconds', 'description_limit_desktop', 'description_limit_mobile',
    'frontend_language', 'backend_language',
    'organizer_name', 'impressum_url', 'source_code_url',
];

function config_snapshot(): array
{
    if (is_link(CONFIG_PATH) || !is_file(CONFIG_PATH)) {
        throw new RuntimeException('Nevalida agordodosiero.');
    }
    $raw = file_get_contents(CONFIG_PATH);
    if ($raw === false) {
        throw new RuntimeException('Nelegebla agordodosiero.');
    }
    $config = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    if (!is_array($config) || array_is_list($config)) {
        throw new RuntimeException('Nevalida agordodosiero.');
    }
    return ['config' => $config, 'revision' => hash('sha256', $raw)];
}

function config_form_values(array $config): array
{
    $values = [];
    foreach (CONFIG_FIELDS as $key) {
        $value = $config[$key] ?? ($key === 'source_code_url' ? installation_source_default() : '');
        $values[$key] = is_string($value) ? $value : '';
    }
    $interval = $config['refresh_interval'] ?? null;
    $values['refresh_seconds'] = is_int($interval) ? (string) ($interval / 1000) : '';
    foreach (['description_limit_desktop' => 270, 'description_limit_mobile' => 200] as $key => $default) {
        $limit = $config[$key] ?? $default;
        $values[$key] = (string) (is_int($limit) && $limit >= 0 && $limit <= 10000 ? $limit : $default);
    }
    return $values;
}

function config_post_values(array $post): array
{
    $values = [];
    foreach (CONFIG_FIELDS as $key) {
        $value = $post[$key] ?? null;
        $value = is_string($value) ? trim($value) : '';
        if (in_array($key, ['event_start', 'event_end'], true)) {
            // La interfaco uzas tt.mm.jjjj; la agordo ĉiam konservas ISO.
            $value = date_to_iso($value) ?? $value;
        }
        $values[$key] = $value;
    }
    return $values;
}

function timezone_options(): array
{
    $zones = DateTimeZone::listIdentifiers(DateTimeZone::ALL);
    if (!in_array('UTC', $zones, true)) {
        $zones[] = 'UTC';
    }
    sort($zones, SORT_STRING);
    return $zones;
}

function valid_text(string $value, int $max): bool
{
    return preg_match('/^[^\x00-\x1f\x7f]{1,' . $max . '}$/uD', $value) === 1;
}

function valid_date(string $value): bool
{
    if (!preg_match('/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/D', $value)) {
        return false;
    }
    [$y, $m, $d] = array_map('intval', explode('-', $value));
    return checkdate($m, $d, $y);
}

function date_to_iso(string $value): ?string
{
    if (!preg_match('/^([0-9]{2})\.([0-9]{2})\.([0-9]{4})$/D', $value, $parts)) {
        return null;
    }
    $iso = $parts[3] . '-' . $parts[2] . '-' . $parts[1];
    return valid_date($iso) ? $iso : null;
}

function date_for_display(string $value): string
{
    if (!valid_date($value)) {
        return $value;
    }
    [$y, $m, $d] = explode('-', $value);
    return $d . '.' . $m . '.' . $y;
}

function date_control(string $key, string $value, array $errors): void
{
    ?>
    <div class="date-control">
      <input id="<?= h($key) ?>" name="<?= h($key) ?>" type="text"
             value="<?= h(date_for_display($value)) ?>" placeholder="dd.mm.yyyy"
             maxlength="10" pattern="[0-9]{2}\.[0-9]{2}\.[0-9]{4}" autocomplete="off"
             required<?= field_attributes($key, $errors) ?>>
      <button class="date-picker-button" type="button" aria-label="<?= e('choose_date') ?>" title="<?= e('choose_date') ?>" hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2"/>
          <path d="M16 3v4M8 3v4M3 10h18"/>
        </svg>
      </button>
      <input class="date-native" type="date" value="<?= h(valid_date($value) ? $value : '') ?>"
             tabindex="-1" aria-hidden="true" aria-label="<?= e('choose_date') ?>">
    </div>
    <?php
}

function valid_web_url(string $value): bool
{
    if (strlen($value) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $value)
        || !filter_var($value, FILTER_VALIDATE_URL)) {
        return false;
    }
    $parts = parse_url($value);
    return is_array($parts) && in_array(strtolower($parts['scheme'] ?? ''), ['http', 'https'], true)
        && isset($parts['host']) && !isset($parts['user']) && !isset($parts['pass']);
}

function validate_settings(array $values, array $original): array
{
    $errors = [];
    if (!valid_text($values['event_name'], 150)) {
        $errors['event_name'] = 'error_event_name';
    }
    if (!valid_text($values['organizer_name'], 200)) {
        $errors['organizer_name'] = 'error_organizer';
    }
    try {
        $target = calendar_url($values['ics_url']);
        // La aktuala adreso jam estas uzata. Nova adreso devas esti publike solvebla.
        // La prokurilo denove kontrolas ĝin ĉe ĈIU elŝuto.
        if ($values['ics_url'] !== ($original['ics_url'] ?? null)) {
            public_calendar_ips($target['host']);
        }
    } catch (Throwable) {
        $errors['ics_url'] = 'error_calendar_url';
    }
    if (!in_array($values['event_timezone'], timezone_options(), true)) {
        $errors['event_timezone'] = 'error_timezone';
    }
    foreach (['event_start', 'event_end'] as $date) {
        if (!valid_date($values[$date])) {
            $errors[$date] = 'error_date';
        }
    }
    if (!isset($errors['event_start']) && !isset($errors['event_end'])
        && $values['event_start'] > $values['event_end']) {
        $errors['event_end'] = 'error_date_order';
    }
    if (!preg_match('/^[0-9]{1,5}$/D', $values['refresh_seconds'])
        || (int) $values['refresh_seconds'] < 30 || (int) $values['refresh_seconds'] > 86400) {
        $errors['refresh_seconds'] = 'error_refresh';
    }
    foreach (['description_limit_desktop', 'description_limit_mobile'] as $key) {
        if (!preg_match('/^[0-9]{1,5}$/D', $values[$key]) || (int) $values[$key] > 10000) {
            $errors[$key] = 'error_description_limit';
        }
    }
    foreach (['frontend_language', 'backend_language'] as $language) {
        if (!in_array($values[$language], LANGUAGE_CODES, true)) {
            $errors[$language] = 'error_language';
        }
    }
    if (!valid_web_url($values['impressum_url'])) {
        $errors['impressum_url'] = 'error_impressum';
    }
    if (!valid_web_url($values['source_code_url'])) {
        $errors['source_code_url'] = 'error_source_code_url';
    }
    return $errors;
}

// Atoma skribo de publika JSON; ne uzu la 0600 permesojn de privataj dosieroj.
function write_public_config(array $config): void
{
    $dir = realpath(dirname(CONFIG_PATH));
    if ($dir === false) {
        throw new RuntimeException('Nevalida agordodosierujo.');
    }
    $tmp = tempnam($dir, '.config-');
    if ($tmp === false || dirname($tmp) !== $dir) {
        if (is_string($tmp) && is_file($tmp)) {
            unlink($tmp);
        }
        throw new RuntimeException('Ne eblis krei provizoran agordodosieron.');
    }
    try {
        $json = json_encode($config, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE
            | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) . "\n";
        if (file_put_contents($tmp, $json) !== strlen($json)
            || !chmod($tmp, 0644) || is_link(CONFIG_PATH) || !rename($tmp, CONFIG_PATH)) {
            throw new RuntimeException('Ne eblis konservi la agordon.');
        }
    } finally {
        if (is_file($tmp)) {
            unlink($tmp);
        }
    }
}

function update_settings(array $values, string $revision): string
{
    global $privateDirectory, $currentAccount;
    // La sama seruro protektas ankaŭ ŝanĝojn de la administraj kontoj.
    return with_lock($privateDirectory, function (string $d) use ($values, $revision, $currentAccount): string {
        if (account_by_version(accounts($d), $currentAccount['version'] ?? null) === null) {
            return 'signed_out';
        }
        $snapshot = config_snapshot();
        if (!hash_equals($snapshot['revision'], $revision)) {
            return 'conflict';
        }
        $config = $snapshot['config'];
        foreach (CONFIG_FIELDS as $key) {
            if ($key === 'refresh_seconds') {
                $config['refresh_interval'] = (int) $values[$key] * 1000;
            } elseif (in_array($key, ['description_limit_desktop', 'description_limit_mobile'], true)) {
                $config[$key] = (int) $values[$key];
            } else {
                $config[$key] = $values[$key];
            }
        }
        // La identigilo devenas de la dosieruja nomo, ne de kopiita agordo.
        $config['storage_namespace'] = installation_namespace();
        // Konservu nekonatajn/agordajn kampojn kaj
        // ankaŭ unu antaŭan version en la privata dosierujo.
        if ($config !== $snapshot['config']) {
            write_json($d . '/config-previous.json', $snapshot['config']);
            write_public_config($config);
        }
        return 'saved';
    });
}

function field_error(string $key, array $errors): void
{
    if (isset($errors[$key])) {
        echo '<p class="field-error" id="error-' . h($key) . '">' . e($errors[$key]) . '</p>';
    }
}

function field_attributes(string $key, array $errors, ?string $hint = null): string
{
    $ids = [];
    if ($hint !== null) {
        $ids[] = $hint;
    }
    if (isset($errors[$key])) {
        $ids[] = 'error-' . $key;
    }
    return (isset($errors[$key]) ? ' aria-invalid="true"' : '')
        . ($ids === [] ? '' : ' aria-describedby="' . h(implode(' ', $ids)) . '"');
}

function option(string $value, string $label, string $selected): void
{
    echo '<option value="' . h($value) . '"' . ($value === $selected ? ' selected' : '')
        . '>' . h($label) . '</option>';
}
