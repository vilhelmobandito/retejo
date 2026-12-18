<?php
declare(strict_types=1);
define('PROGRAMO_ADMIN', true);
require __DIR__ . '/komuna.php';

bootstrap();
post_only();
csrf_check();
try {
    $token = remember_token();
    $hash = $_SESSION['remember_hash'] ?? null;
    with_lock($privateDirectory, function (string $d) use ($token, $hash): void {
        $s = state($d);
        if (is_string($hash)) {
            unset($s['remember'][$hash]);
        }
        if ($token !== null) {
            unset($s['remember'][hash('sha256', $token)]);
        }
        save_state($d, $s);
    });
    clear_remember();
    $_SESSION = [];
    setcookie(session_name(), '', cookie_options(time() - 3600));
    if (!session_destroy()) {
        throw new RuntimeException('Ne eblis nuligi seancon.');
    }
    redirect('login.php');
} catch (Throwable $error) {
    error_log('Programo admin: ' . $error->getMessage());
    abort_page(503, 'setup_required');
}
