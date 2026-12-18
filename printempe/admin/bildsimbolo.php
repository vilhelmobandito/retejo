<?php
declare(strict_types=1);
define('PROGRAMO_ADMIN', true);
require __DIR__ . '/komuna.php';
require __DIR__ . '/bildsimbolaj-agordoj.php';

bootstrap();
if (!signed_in()) {
    redirect('login.php');
}

$revision = installation_icon_version();
$message = null;
$isSuccess = false;
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'POST') {
    csrf_check();
    $postedRevision = $_POST['revision'] ?? null;
    $action = $_POST['action'] ?? null;
    if (!is_string($postedRevision)
        || !preg_match('/^(original|[a-f0-9]{64})$/D', $postedRevision)
        || !in_array($action, ['upload', 'reset'], true)) {
        abort_page(400, 'invalid_request');
    }
    if (!hash_equals($revision, $postedRevision)) {
        $message = 'icon_conflict';
        http_response_code(409);
    } else {
        try {
            $icons = $action === 'upload' ? icons_from_upload($_FILES['icon'] ?? null) : null;
            $result = update_icons($postedRevision, $icons);
            if ($result === 'signed_out') {
                redirect('login.php');
            }
            if ($result === 'conflict') {
                $revision = installation_icon_version();
                $message = 'icon_conflict';
                http_response_code(409);
            } else {
                $_SESSION['icon_saved'] = true;
                redirect('bildsimbolo.php');
            }
        } catch (DomainException $error) {
            $message = $error->getMessage();
            http_response_code(422);
        } catch (Throwable $error) {
            error_log('Programo admin: ' . $error->getMessage());
            $message = 'icon_save_error';
            http_response_code(500);
        }
    }
} elseif ($method === 'GET') {
    if (!empty($_SESSION['icon_saved'])) {
        $message = 'icon_saved';
        $isSuccess = true;
        unset($_SESSION['icon_saved']);
    }
} else {
    header('Allow: GET, POST');
    abort_page(405, 'invalid_request');
}
$gd = function_exists('imagecreatefrompng') && function_exists('imagepng');
page_open('icon_settings', true);
?>
<?php if ($message !== null): ?>
  <p class="notice<?= $isSuccess ? ' success' : '' ?>" role="<?= $isSuccess ? 'status' : 'alert' ?>"><?= e($message) ?></p>
<?php endif; ?>
<section class="icon-settings">
  <h2><?= e('icon_current') ?></h2>
  <div class="icon-previews">
    <?php foreach (['512' => '96', '192' => '48', 'ico' => '24'] as $kind => $display): ?>
      <div class="icon-preview">
        <img src="../<?= h(installation_icon_url((string) $kind, $revision)) ?>" width="<?= h($display) ?>" height="<?= h($display) ?>" alt="<?= e('icon_current') ?>">
        <span><?= h($kind === 'ico' ? 'ICO' : $kind . ' × ' . $kind) ?></span>
      </div>
    <?php endforeach; ?>
  </div>
  <?php if (!$gd): ?>
    <p class="notice" role="alert"><?= e('icon_gd_required') ?></p>
  <?php else: ?>
    <form method="post" action="bildsimbolo.php" enctype="multipart/form-data" class="icon-upload">
      <?php csrf_field(); ?>
      <input type="hidden" name="revision" value="<?= h($revision) ?>">
      <input type="hidden" name="action" value="upload">
      <div class="field">
        <label for="icon-upload"><?= e('icon_upload_label') ?></label>
        <input id="icon-upload" name="icon" type="file" accept="image/png,.png" required aria-describedby="icon-hint">
        <p id="icon-hint" class="hint"><?= e('icon_upload_hint') ?></p>
      </div>
      <div id="icon-new-preview" class="icon-new-preview" hidden>
        <span><?= e('icon_new_preview') ?></span>
        <img id="icon-new-image" alt="<?= e('icon_new_preview') ?>" width="96" height="96">
      </div>
      <div class="form-actions"><button type="submit" class="primary"><?= e('save_changes') ?></button></div>
    </form>
  <?php endif; ?>
  <?php if ($revision !== 'original'): ?>
    <form method="post" action="bildsimbolo.php" class="icon-reset" id="icon-reset">
      <?php csrf_field(); ?>
      <input type="hidden" name="revision" value="<?= h($revision) ?>">
      <input type="hidden" name="action" value="reset">
      <p class="hint"><?= e('icon_reset_hint') ?></p>
      <button type="submit" class="secondary" data-confirm="<?= e('icon_reset_confirm') ?>"><?= e('icon_reset') ?></button>
    </form>
  <?php endif; ?>
</section>
<script src="js/bildsimbolo.js?v=1" defer></script>
<?php page_close(); ?>
