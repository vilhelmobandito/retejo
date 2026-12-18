<?php
declare(strict_types=1);
define('PROGRAMO_ADMIN', true);
require __DIR__ . '/komuna.php';

bootstrap();
if (signed_in()) {
    redirect('index.php');
}

$errorKey = null;
$wait = 0;
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    csrf_check();
    $username = $_POST['username'] ?? '';
    $password = $_POST['password'] ?? '';
    if (!is_string($username) || !is_string($password)) {
        abort_page(400, 'invalid_request');
    }
    try {
        $result = attempt_login($privateDirectory, $username, $password, ($_POST['remember'] ?? '') === '1');
        if ($result['ok']) {
            $remember = $result['remember'];
            start_authenticated_session($result['version'], $remember[1] ?? null);
            if ($remember !== null) {
                set_remember($remember[0], $remember[2]);
            } else {
                clear_remember();
            }
            redirect('index.php');
        }
        $wait = $result['wait'];
        http_response_code($result['blocked'] ? 429 : 401);
        header('Retry-After: ' . $wait);
        $errorKey = $result['blocked'] ? 'too_many_attempts' : 'login_failed';
    } catch (Throwable $error) {
        error_log('Programo admin: ' . $error->getMessage());
        abort_page(503, 'setup_required');
    }
} elseif (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET, POST');
    abort_page(405, 'invalid_request');
}

page_open('login');
if ($errorKey !== null): ?>
  <p class="notice" role="alert"><?= e($errorKey, ['seconds' => $wait]) ?></p>
<?php endif; ?>
<form action="login.php" method="post">
  <?php csrf_field(); ?>
  <label for="username"><?= e('username') ?></label>
  <input id="username" name="username" autocomplete="username" required maxlength="80">
  <label for="password"><?= e('password') ?></label>
  <input id="password" name="password" type="password" autocomplete="current-password" required maxlength="72">
  <label class="remember">
    <input type="checkbox" name="remember" value="1">
    <?= e('remember_me') ?>
  </label>
  <button class="primary" type="submit"><?= e('login') ?></button>
</form>
<?php page_close(); ?>
