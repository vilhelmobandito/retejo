<?php
declare(strict_types=1);
define('PROGRAMO_ADMIN', true);
require __DIR__ . '/komuna.php';
require __DIR__ . '/kategoriaj-agordoj.php';

bootstrap();
if (!signed_in()) {
    redirect('login.php');
}

try {
    $snapshot = category_snapshot();
} catch (Throwable $error) {
    error_log('Programo admin: ' . $error->getMessage());
    abort_page(503, 'categories_load_error');
}
$values = $snapshot['config'];
$message = null;
$isSuccess = false;
$method = $_SERVER['REQUEST_METHOD'] ?? '';

if ($method === 'POST') {
    csrf_check();
    $revision = $_POST['revision'] ?? null;
    $payload = $_POST['payload'] ?? null;
    if (!is_string($revision) || !preg_match('/^[a-f0-9]{64}$/D', $revision)) {
        abort_page(400, 'invalid_request');
    }
    if (!hash_equals($snapshot['revision'], $revision)) {
        $message = 'categories_conflict';
        http_response_code(409);
    } else {
        try {
            if (!is_string($payload) || strlen($payload) > CATEGORY_MAX_BYTES) {
                throw new InvalidArgumentException('Nevalida kategoriaro.');
            }
            $values = clean_category_config(json_decode($payload, true, 64, JSON_THROW_ON_ERROR));
            $result = update_categories($values, $revision);
            if ($result === 'signed_out') {
                redirect('login.php');
            }
            if ($result === 'conflict') {
                $snapshot = category_snapshot();
                $values = $snapshot['config'];
                $message = 'categories_conflict';
                http_response_code(409);
            } else {
                $_SESSION['categories_saved'] = true;
                redirect('kategorioj.php');
            }
        } catch (InvalidArgumentException | JsonException $error) {
            $message = 'categories_validation_error';
            http_response_code(422);
        } catch (Throwable $error) {
            error_log('Programo admin: ' . $error->getMessage());
            $message = 'categories_save_error';
            http_response_code(500);
        }
    }
} elseif ($method === 'GET') {
    if (!empty($_SESSION['categories_saved'])) {
        $message = 'categories_saved';
        $isSuccess = true;
        unset($_SESSION['categories_saved']);
    }
} else {
    header('Allow: GET, POST');
    abort_page(405, 'invalid_request');
}

$labels = [];
foreach ([
    'all_day_colors', 'category_name', 'prefixes', 'prefixes_hint', 'always_visible_label',
    'always_visible_hint', 'light_mode', 'dark_mode', 'background_color', 'text_color',
    'default_text_color', 'example_event', 'delete_category', 'confirm_delete_category',
    'move_up', 'move_down', 'eyedropper', 'invalid_color', 'invalid_name', 'invalid_prefixes',
    'no_categories', 'max_categories', 'new_category', 'categories_validation_error',
    'category_color_picker', 'eyedropper_error',
] as $key) {
    $labels[$key] = tr($key);
}

page_open('categories', true);
?>
<?php if ($message !== null): ?>
  <p class="notice<?= $isSuccess ? ' success' : '' ?>" role="<?= $isSuccess ? 'status' : 'alert' ?>"><?= e($message) ?></p>
<?php endif; ?>
<form action="kategorioj.php" method="post" class="categories-form" id="categories-form" novalidate>
  <?php csrf_field(); ?>
  <input type="hidden" name="revision" value="<?= h($snapshot['revision']) ?>">
  <textarea name="payload" id="category-payload" hidden><?= h(json_encode($values, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) ?></textarea>
  <textarea id="category-labels" hidden readonly><?= h(json_encode($labels, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) ?></textarea>
  <noscript><p class="notice"><?= e('javascript_required') ?></p></noscript>
  <p class="notice" id="categories-error" role="alert" hidden></p>
  <div id="all-day-editor"></div>
  <div class="category-list-heading">
    <h2><?= e('categories') ?></h2>
    <button class="secondary" type="button" id="add-category" disabled>+ <?= e('add_category') ?></button>
  </div>
  <p class="hint"><?= e('category_order_hint') ?></p>
  <div class="category-list" id="category-list"></div>
  <div class="form-actions">
    <a class="secondary cancel-link" href="kategorioj.php"><?= e('discard_changes') ?></a>
    <button class="primary" type="submit" id="save-categories" disabled><?= e('save_changes') ?></button>
  </div>
</form>
<script src="js/kategorioj.js?v=1" defer></script>
<?php page_close(); ?>
