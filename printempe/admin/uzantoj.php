<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

define('PROGRAMO_ADMIN', true);
require __DIR__ . '/komuna.php';
umask(0077);

try {
    $action = $argv[1] ?? '';
    $username = $argv[2] ?? '';
    if (!in_array($action, ['create', 'change', 'remove', 'list'], true)) {
        throw new RuntimeException('Nevalida ago.');
    }
    if ($action !== 'list' && !preg_match('/^[\p{L}\p{N}_.@-]{1,80}$/uD', $username)) {
        throw new RuntimeException('Nevalida uzantnomo.');
    }
    $hash = null;
    if (in_array($action, ['create', 'change'], true)) {
        $password = fgets(STDIN);
        if ($password === false) {
            throw new RuntimeException('Mankas pasvorto.');
        }
        $password = rtrim($password, "\r\n");
        if (strlen($password) < 12 || strlen($password) > 72) {
            throw new RuntimeException('La pasvorto devas havi 12–72 bajtojn.');
        }
        $algorithm = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
        $hash = password_hash($password, $algorithm);
        unset($password);
    }

    $dir = private_dir();
    if ($action === 'create' && !is_dir($dir) && !mkdir($dir, 0700)) {
        throw new RuntimeException('Ne eblis krei privatan dosierujon.');
    }
    $dir = check_private_dir();
    $sessions = $dir . '/seancoj';
    if ($action === 'create' && !is_dir($sessions) && !mkdir($sessions, 0700)) {
        throw new RuntimeException('Ne eblis krei seancan dosierujon.');
    }
    if (!is_dir($sessions) || is_link($sessions)
        || (fileperms($sessions) & 0077) !== 0 || !is_writable($sessions)) {
        throw new RuntimeException('Nevalida seanca dosierujo.');
    }

    with_lock($dir, function (string $d) use ($action, $username, $hash): void {
        $usersPath = $d . '/uzantoj.json';
        $statePath = $d . '/stato.json';
        $hasUsers = file_exists($usersPath) || is_link($usersPath);
        $hasState = file_exists($statePath) || is_link($statePath);
        if ($hasUsers !== $hasState) {
            throw new RuntimeException('Nekompletaj privataj datumoj; kontrolu la dosierojn.');
        }
        if (!$hasUsers && $action !== 'create') {
            throw new RuntimeException('Ankoraŭ ne ekzistas administra konto.');
        }
        $users = $hasUsers ? accounts($d) : [];
        if ($action === 'list') {
            foreach ($users as $user) {
                fwrite(STDOUT, $user['username'] . "\n");
            }
            return;
        }

        $s = $hasState ? state($d) : empty_state();
        $existing = account_by_username($users, $username);
        if ($action === 'create' && $existing !== null) {
            throw new RuntimeException('La uzantnomo jam ekzistas. Uzu --change-password por ŝanĝi la pasvorton.');
        }
        if ($action !== 'create' && $existing === null) {
            throw new RuntimeException('La uzanto ne ekzistas.');
        }
        if ($action === 'remove' && count($users) === 1) {
            throw new RuntimeException('Ne eblas forigi la lastan administranton.');
        }

        if ($existing !== null) {
            // Neniam tuŝu la seancojn aŭ kuketojn de aliaj administrantoj.
            $users = array_values(array_filter($users, static fn(array $user): bool =>
                $user['username'] !== $username
            ));
            $s['remember'] = array_filter($s['remember'], static fn($record): bool =>
                is_array($record) && ($record['version'] ?? null) !== $existing['version']
            );
            unset($s['limits'][username_limit_key($username)]);
        }
        if ($action !== 'remove') {
            $users[] = [
                'username' => $username,
                'password_hash' => $hash,
                // Nova versio nuligas nur la antaŭajn seancojn de ĉi tiu konto.
                'version' => bin2hex(random_bytes(32)),
            ];
        }

        // Skribu unue la stato-dosieron kaj poste la uzantaron. Se la unua
        // skribo malsukcesas, la antaŭa uzantaro restas netuŝita.
        save_state($d, $s);
        write_json($usersPath, ['users' => $users]);

        $message = match ($action) {
            'create' => 'Nova administranto kreita.',
            'change' => 'Pasvorto ŝanĝita. La antaŭaj ensalutoj de ĉi tiu uzanto estas nuligitaj.',
            'remove' => 'Administranto forigita. Liaj aŭ ŝiaj antaŭaj ensalutoj estas nuligitaj.',
        };
        fwrite(STDOUT, $message . "\n");
    });
    if ($action !== 'list') {
        fwrite(STDOUT, "Privata dosierujo: $dir\n");
    }
} catch (Throwable $error) {
    fwrite(STDERR, 'Eraro: ' . $error->getMessage() . "\n");
    exit(1);
}
