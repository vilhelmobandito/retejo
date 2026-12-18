<?php
declare(strict_types=1);

if (!defined('PROGRAMO_ADMIN')) {
    http_response_code(404);
    exit;
}

define('PROGRAMO_INSTALLATION', true);
require dirname(__DIR__) . '/php/instalo.php';

// Privataj datumoj restas ekster la reta dosierujo kaj Git.
function private_dir(): string
{
    return installation_private_dir();
}

function inside_dir(string $path, string $parent): bool
{
    return $path === $parent || str_starts_with($path, rtrim($parent, '/') . '/');
}

function check_private_dir(): string
{
    $dir = private_dir();
    $real = realpath($dir);
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if ($real === false || $real !== $dir || !is_dir($real) || !is_readable($real)
        || !is_writable($real) || ($root !== false && inside_dir($real, $root))
        || inside_dir($real, dirname(__DIR__, 2)) || (fileperms($real) & 0077) !== 0) {
        throw new RuntimeException('Nevalida privata dosierujo.');
    }
    return $real;
}

function read_json(string $path): array
{
    if (is_link($path) || !is_file($path) || !is_readable($path)) {
        throw new RuntimeException('Nelegebla dosiero.');
    }
    $raw = file_get_contents($path);
    if ($raw === false) {
        throw new RuntimeException('Nelegebla dosiero.');
    }
    $value = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    if (!is_array($value)) {
        throw new RuntimeException('Nevalida JSON.');
    }
    return $value;
}

// Atoma anstataŭigo: ne lasu duonskribitan JSON-dosieron.
function write_json(string $path, array $data): void
{
    $tmp = tempnam(dirname($path), '.tmp-');
    if ($tmp === false) {
        throw new RuntimeException('Ne eblis krei provizoran dosieron.');
    }
    try {
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . "\n";
        if (!chmod($tmp, 0600) || file_put_contents($tmp, $json) !== strlen($json)
            || !rename($tmp, $path)) {
            throw new RuntimeException('Ne eblis konservi privatajn datumojn.');
        }
    } finally {
        if (is_file($tmp)) {
            unlink($tmp);
        }
    }
}

function with_lock(string $dir, callable $action): mixed
{
    $path = $dir . '/seruro';
    if (is_link($path)) {
        throw new RuntimeException('Nevalida seruro.');
    }
    $file = fopen($path, 'c');
    if ($file === false) {
        throw new RuntimeException('Ne eblis malfermi seruron.');
    }
    try {
        if (!flock($file, LOCK_EX)) {
            throw new RuntimeException('Ne eblis ŝlosi datumojn.');
        }
        try {
            return $action($dir);
        } finally {
            flock($file, LOCK_UN);
        }
    } finally {
        fclose($file);
    }
}

function empty_state(): array
{
    return ['limits' => [], 'remember' => []];
}

// Ankaŭ la malnova unu-uzanta dosiero restas legebla.
function accounts(string $dir): array
{
    $data = read_json($dir . '/uzantoj.json');
    $users = isset($data['username']) ? [$data] : ($data['users'] ?? null);
    if (!is_array($users) || !array_is_list($users) || count($users) === 0) {
        throw new RuntimeException('Nevalida uzantaro.');
    }
    $names = [];
    $versions = [];
    foreach ($users as $user) {
        if (!is_array($user) || !is_string($user['username'] ?? null)
            || !preg_match('/^[\p{L}\p{N}_.@-]{1,80}$/uD', $user['username'])
            || !is_string($user['password_hash'] ?? null)
            || password_get_info($user['password_hash'])['algo'] === null
            || !is_string($user['version'] ?? null)
            || !preg_match('/^[a-f0-9]{64}$/D', $user['version'])
            || isset($names[$user['username']]) || isset($versions[$user['version']])) {
            throw new RuntimeException('Nevalida aŭ duobla uzanto.');
        }
        $names[$user['username']] = true;
        $versions[$user['version']] = true;
    }
    return $users;
}

function account_by_username(array $users, string $username): ?array
{
    foreach ($users as $user) {
        if (hash_equals($user['username'], $username)) {
            return $user;
        }
    }
    return null;
}

function account_by_version(array $users, mixed $version): ?array
{
    if (!is_string($version)) {
        return null;
    }
    foreach ($users as $user) {
        if (hash_equals($user['version'], $version)) {
            return $user;
        }
    }
    return null;
}

function empty_limit(): array
{
    return ['failures' => 0, 'next_attempt' => 0, 'last_failure' => 0];
}

function valid_limit(mixed $limit): bool
{
    if (!is_array($limit)) {
        return false;
    }
    foreach (['failures', 'next_attempt', 'last_failure'] as $key) {
        if (!is_int($limit[$key] ?? null) || $limit[$key] < 0) {
            return false;
        }
    }
    return true;
}

function state(string $dir): array
{
    $s = read_json($dir . '/stato.json');
    if (!is_array($s['remember'] ?? null)) {
        throw new RuntimeException('Nevalida stato.');
    }
    // Migrigi la malnovan komunan limigon sen forigi memorkuketojn.
    if (!array_key_exists('limits', $s)) {
        if (!valid_limit($s)) {
            throw new RuntimeException('Nevalida stato.');
        }
        $legacy = array_intersect_key($s, empty_limit());
        $s = ['limits' => ['legacy' => $legacy], 'remember' => $s['remember']];
    }
    if (!is_array($s['limits'])) {
        throw new RuntimeException('Nevalida stato.');
    }
    foreach ($s['limits'] as $key => $limit) {
        if (!valid_limit($limit)) {
            throw new RuntimeException('Nevalida stato.');
        }
        if ($limit['last_failure'] <= time() - 900 && $limit['next_attempt'] <= time()) {
            unset($s['limits'][$key]);
        }
    }
    return $s;
}

function save_state(string $dir, array $s): void
{
    $s['remember'] = array_filter(
        $s['remember'],
        static fn($record): bool => is_array($record)
            && is_int($record['expires'] ?? null) && $record['expires'] > time()
            && is_string($record['version'] ?? null)
    );
    $s['limits'] = array_filter(
        $s['limits'],
        static fn($limit): bool => $limit['last_failure'] > time() - 900
            || $limit['next_attempt'] > time()
    );
    write_json($dir . '/stato.json', $s);
}

function username_limit_key(string $username): string
{
    return 'u:' . hash('sha256', $username);
}

function ip_limit_key(): string
{
    // Ne fidu IP-adresojn liveritajn de la retumilo en HTTP-kapoj.
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $packed = filter_var($ip, FILTER_VALIDATE_IP) ? inet_pton($ip) : false;
    return 'ip:' . hash('sha256', $packed !== false ? $packed : 'unknown');
}

function h(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function dictionary(string $language): array
{
    $base = dirname(__DIR__) . '/lingvoj/';
    return array_replace(
        read_json($base . $language . '.json'),
        read_json($base . 'admin/' . $language . '.json')
    );
}

function language(): array
{
    $fallback = dictionary('eo');
    $code = 'eo';
    try {
        $config = read_json(dirname(__DIR__) . '/config.json');
        if (in_array($config['backend_language'] ?? null, ['eo', 'en', 'es', 'de'], true)) {
            $code = $config['backend_language'];
        }
        return [$code, array_replace($fallback, dictionary($code))];
    } catch (Throwable) {
        return ['eo', $fallback];
    }
}

function tr(string $key, array $params = []): string
{
    global $translations;
    $value = $translations[$key] ?? $key;
    if (!is_string($value)) {
        return $key;
    }
    foreach ($params as $name => $replacement) {
        $value = str_replace('{' . $name . '}', (string) $replacement, $value);
    }
    return $value;
}

function e(string $key, array $params = []): string
{
    return h(tr($key, $params));
}

function abort_page(int $status, string $key): never
{
    http_response_code($status);
    page_open('administration');
    echo '<p class="notice" role="alert">' . e($key) . '</p>';
    echo '<a class="text-link" href="index.php">' . e('back_admin') . '</a>';
    page_close();
    exit;
}

function page_open(string $title, bool $wide = false): void
{
    global $languageCode, $currentAccount;
    ?><!doctype html>
<html lang="<?= h($languageCode ?? 'eo') ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#dadcde">
  <title><?= e($title) ?></title>
  <link rel="icon" href="../<?= h(installation_icon_url('svg', installation_icon_version())) ?>" type="image/svg+xml">
  <link rel="stylesheet" href="styles.css?v=5">
  <script src="../js/temo.js?v=2" defer></script>
</head>
<body>
  <header class="topbar">
    <a class="text-link" href="../"><?= e('back_program') ?></a>
    <div class="topbar-actions">
      <?php if ($wide && signed_in()): ?>
        <span class="account-name"><?= h($currentAccount['username']) ?></span>
        <form action="logout.php" method="post" class="logout-form">
          <?php csrf_field(); ?>
          <button class="secondary" type="submit"><?= e('logout') ?></button>
        </form>
      <?php endif; ?>
      <button id="theme-toggle" data-theme-storage="admin-theme" class="theme-toggle" type="button" aria-label="<?= e('theme_toggle') ?>" title="<?= e('theme_toggle') ?>">☀︎ / ☾</button>
    </div>
  </header>
  <main<?= $wide ? ' class="admin-main"' : '' ?>>
    <section class="panel<?= $wide ? ' panel-wide' : '' ?>">
      <h1><?= e($wide ? 'administration' : $title) ?></h1>
      <?php if ($wide && signed_in()): ?>
        <nav class="admin-tabs" aria-label="<?= e('administration') ?>">
          <a href="index.php"<?= $title === 'settings' ? ' aria-current="page"' : '' ?>><?= e('settings') ?></a>
          <a href="kategorioj.php"<?= $title === 'categories' ? ' aria-current="page"' : '' ?>><?= e('categories') ?></a>
          <a href="bildsimbolo.php"<?= $title === 'icon_settings' ? ' aria-current="page"' : '' ?>><?= e('icon_settings') ?></a>
        </nav>
      <?php endif; ?>
<?php
}

function page_close(): void
{
    ?>
    </section>
  </main>
</body>
</html>
<?php
}

function redirect(string $target): never
{
    header('Location: ' . $target, true, 303);
    exit;
}

function csrf_check(): void
{
    $token = $_POST['csrf'] ?? null;
    if (!is_string($token) || !isset($_SESSION['csrf'])
        || !hash_equals($_SESSION['csrf'], $token)) {
        abort_page(403, 'invalid_request');
    }
}

function csrf_field(): void
{
    echo '<input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '">';
}

function post_only(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        abort_page(405, 'invalid_request');
    }
}

// La kuketo por memori ensaluton ne estas la PHP-seanca identigilo.
const REMEMBER_SECONDS = 180 * 86400;

function cookie_options(int $expires = 0): array
{
    global $cookiePath, $isHttps;
    return [
        'expires' => $expires, 'path' => $cookiePath, 'secure' => $isHttps,
        'httponly' => true, 'samesite' => 'Strict',
    ];
}

function remember_name(): string
{
    return session_name() . 'remember';
}

function remember_token(): ?string
{
    $token = $_COOKIE[remember_name()] ?? null;
    return is_string($token) && preg_match('/^[a-f0-9]{64}$/D', $token) ? $token : null;
}

function set_remember(string $token, int $expires): void
{
    if (!setcookie(remember_name(), $token, cookie_options($expires))) {
        throw new RuntimeException('Ne eblis agordi kuketon.');
    }
}

function clear_remember(): void
{
    setcookie(remember_name(), '', cookie_options(time() - 3600));
}

function new_remember(array &$s, string $version): array
{
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $expires = time() + REMEMBER_SECONDS;
    $s['remember'][$hash] = ['version' => $version, 'expires' => $expires];
    return [$token, $hash, $expires];
}

function signed_in(): bool
{
    global $currentAccount;
    return is_array($currentAccount) && isset($_SESSION['version'])
        && is_string($_SESSION['version'])
        && hash_equals($currentAccount['version'], $_SESSION['version']);
}

function start_authenticated_session(string $version, ?string $rememberHash = null): void
{
    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Ne eblis renovigi seancon.');
    }
    $_SESSION = ['version' => $version, 'csrf' => bin2hex(random_bytes(32))];
    if ($rememberHash !== null) {
        $_SESSION['remember_hash'] = $rememberHash;
    }
}

// Renovigi memorkuketon unufoje tage, kaj rotacii ĝin post aŭtomata ensaluto.
function restore_or_renew(string $dir): void
{
    global $currentAccount;
    $token = remember_token();
    if ($token === null) {
        return;
    }
    $hash = hash('sha256', $token);
    $activeVersion = signed_in() ? $currentAccount['version'] : null;
    $result = with_lock($dir, function (string $d) use ($hash, $token, $activeVersion): ?array {
        $s = state($d);
        $record = $s['remember'][$hash] ?? null;
        if (!is_array($record) || !is_int($record['expires'] ?? null) || $record['expires'] <= time()) {
            return null;
        }
        $user = account_by_version(accounts($d), $record['version'] ?? null);
        if ($user === null || ($activeVersion !== null && $user['version'] !== $activeVersion)) {
            return null;
        }
        if ($activeVersion === null) {
            unset($s['remember'][$hash]);
            $new = new_remember($s, $user['version']);
            save_state($d, $s);
            return ['user' => $user, 'cookie' => $new];
        }
        if ($record['expires'] < time() + REMEMBER_SECONDS - 86400) {
            $expires = time() + REMEMBER_SECONDS;
            $s['remember'][$hash]['expires'] = $expires;
            save_state($d, $s);
            return ['user' => $user, 'cookie' => [$token, $hash, $expires]];
        }
        return ['user' => $user, 'cookie' => [$token, $hash, 0]];
    });
    if ($result === null) {
        clear_remember();
        return;
    }
    $currentAccount = $result['user'];
    $cookie = $result['cookie'];
    if ($activeVersion === null) {
        start_authenticated_session($currentAccount['version'], $cookie[1]);
    } else {
        $_SESSION['remember_hash'] = $cookie[1];
    }
    if ($cookie[2] !== 0) {
        set_remember($cookie[0], $cookie[2]);
    }
}

// Limigi laŭ uzantnomo (ankaŭ inter diversaj IP-adresoj) KAJ laŭ IP.
function attempt_login(string $dir, string $username, string $password, bool $remember): array
{
    return with_lock($dir, function (string $d) use ($username, $password, $remember): array {
        $users = accounts($d);
        $s = state($d);
        $now = time();
        $userKey = username_limit_key($username);
        $ipKey = ip_limit_key();
        $keys = [$userKey, $ipKey];
        $wait = max(0, ($s['limits']['legacy']['next_attempt'] ?? 0) - $now);
        foreach ($keys as $key) {
            $wait = max($wait, ($s['limits'][$key]['next_attempt'] ?? 0) - $now);
        }
        if ($wait > 0) {
            return ['ok' => false, 'wait' => $wait, 'blocked' => true];
        }

        // Limo de la nombro de rikordoj kontraŭ senlima kresko de la JSON.
        $missing = count(array_diff($keys, array_keys($s['limits'])));
        if (count($s['limits']) + $missing > 4096) {
            return ['ok' => false, 'wait' => 60, 'blocked' => true];
        }
        $user = account_by_username($users, $username);
        // Ĉiam kontroli haŝon, ankaŭ por neekzistanta uzanto.
        $hash = $user['password_hash'] ?? $users[0]['password_hash'];
        $passwordOk = strlen($password) <= 72 && password_verify($password, $hash);
        if (!$passwordOk || $user === null) {
            foreach ($keys as $key) {
                $limit = $s['limits'][$key] ?? empty_limit();
                $limit['failures'] = min(5, $limit['failures'] + 1);
                $delay = min(60, 5 * (2 ** ($limit['failures'] - 1)));
                $limit['last_failure'] = $now;
                $limit['next_attempt'] = $now + $delay;
                $s['limits'][$key] = $limit;
                $wait = max($wait, $delay);
            }
            save_state($d, $s);
            return ['ok' => false, 'wait' => $wait, 'blocked' => false];
        }

        // Sukcesa ensaluto malŝlosas nur ĉi tiun uzanton kaj IP-adreson.
        unset($s['limits'][$userKey], $s['limits'][$ipKey]);
        $old = remember_token();
        if ($old !== null) {
            unset($s['remember'][hash('sha256', $old)]);
        }
        $new = $remember ? new_remember($s, $user['version']) : null;
        save_state($d, $s);
        return ['ok' => true, 'version' => $user['version'], 'remember' => $new];
    });
}

function bootstrap(): void
{
    global $languageCode, $translations, $privateDirectory, $currentAccount, $isHttps, $cookiePath;
    umask(0077);
    ini_set('display_errors', '0');
    // La administra interfaco neniam estu kaŝmemorigita.
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:");
    [$languageCode, $translations] = language();
    $isHttps = in_array(strtolower((string) ($_SERVER['HTTPS'] ?? '')), ['on', '1', 'true'], true);
    $local = PHP_SAPI === 'cli-server'
        && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
        && preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/iD', $_SERVER['HTTP_HOST'] ?? '');
    if (!$isHttps && !$local) {
        abort_page(403, 'https_required');
    }
    $cookiePath = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/admin/index.php'), '/') . '/';
    try {
        $privateDirectory = check_private_dir();
        $sessions = $privateDirectory . '/seancoj';
        if (!is_dir($sessions) || is_link($sessions) || !is_writable($sessions)
            || (fileperms($sessions) & 0077) !== 0) {
            throw new RuntimeException('Nevalida seanca dosierujo.');
        }
        if (session_status() !== PHP_SESSION_NONE) {
            throw new RuntimeException('Seanco jam aktiva.');
        }
        if (ini_get('session.save_handler') !== 'files') {
            ini_set('session.save_handler', 'files');
        }
        session_save_path($sessions);
        session_name('ProgramoAdmin' . substr(hash('sha256', __DIR__), 0, 12));
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_cookies', '1');
        // La defaŭltoj jam estas sekuraj; ne ŝanĝu la malrekomenditajn
        // parametrojn de PHP 8.4+ sen bezono.
        if (ini_get('session.use_only_cookies') !== '1') {
            ini_set('session.use_only_cookies', '1');
        }
        if (ini_get('session.use_trans_sid') !== '0') {
            ini_set('session.use_trans_sid', '0');
        }
        if (session_save_path() !== $sessions || ini_get('session.save_handler') !== 'files'
            || ini_get('session.use_strict_mode') !== '1'
            || ini_get('session.use_cookies') !== '1'
            || ini_get('session.use_only_cookies') !== '1'
            || ini_get('session.use_trans_sid') !== '0') {
            throw new RuntimeException('Nesekura seanca agordo.');
        }
        ini_set('session.gc_maxlifetime', (string) (7 * 86400));
        ini_set('session.gc_probability', '1');
        ini_set('session.gc_divisor', '100');
        if (!session_set_cookie_params([
            'lifetime' => 0, 'path' => $cookiePath, 'domain' => '', 'secure' => $isHttps,
            'httponly' => true, 'samesite' => 'Strict',
        ])) {
            throw new RuntimeException('Ne eblis agordi seancan kuketon.');
        }
        if (!session_start()) {
            throw new RuntimeException('Ne eblis komenci seancon.');
        }
        $currentAccount = with_lock($privateDirectory, fn(string $d) =>
            account_by_version(accounts($d), $_SESSION['version'] ?? null)
        );
        if (!signed_in() && isset($_SESSION['version'])) {
            $_SESSION = [];
        }
        $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
        restore_or_renew($privateDirectory);
    } catch (Throwable $error) {
        error_log('Programo admin: ' . $error->getMessage());
        abort_page(503, 'setup_required');
    }
}
