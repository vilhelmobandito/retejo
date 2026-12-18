<?php
declare(strict_types=1);
define('PROGRAMO_INSTALLATION', true);
require __DIR__ . '/php/instalo.php';

installation_public_headers('application/json; charset=utf-8');
try {
    echo json_encode(installation_config(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
} catch (Throwable $error) {
    error_log('Programo config: ' . $error->getMessage());
    http_response_code(503);
    echo '{}';
}
