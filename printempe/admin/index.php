<?php
declare(strict_types=1);
define('PROGRAMO_ADMIN', true);
require __DIR__ . '/komuna.php';
require __DIR__ . '/agordoj.php';

bootstrap();
if (!signed_in()) {
    redirect('login.php');
}

try {
    $snapshot = config_snapshot();
} catch (Throwable $error) {
    error_log('Programo admin: ' . $error->getMessage());
    abort_page(503, 'settings_load_error');
}
$values = config_form_values($snapshot['config']);
$errors = [];
$message = null;
$isSuccess = false;
$method = $_SERVER['REQUEST_METHOD'] ?? '';

if ($method === 'POST') {
    csrf_check();
    $revision = $_POST['revision'] ?? null;
    if (!is_string($revision) || !preg_match('/^[a-f0-9]{64}$/D', $revision)) {
        abort_page(400, 'invalid_request');
    }
    $values = config_post_values($_POST);
    if (!hash_equals($snapshot['revision'], $revision)) {
        $message = 'settings_conflict';
        $values = config_form_values($snapshot['config']);
        http_response_code(409);
    } else {
        $errors = validate_settings($values, $snapshot['config']);
        if ($errors !== []) {
            $message = 'settings_validation_error';
            http_response_code(422);
        } else {
            try {
                $result = update_settings($values, $revision);
                if ($result === 'signed_out') {
                    redirect('login.php');
                }
                if ($result === 'conflict') {
                    // Montru la nunajn valorojn anstataŭ superskribi la alian ŝanĝon.
                    $snapshot = config_snapshot();
                    $values = config_form_values($snapshot['config']);
                    $message = 'settings_conflict';
                    http_response_code(409);
                } else {
                    // POST -> GET, tiel la nova lingvo tuj aplikiĝas.
                    $_SESSION['settings_saved'] = true;
                    redirect('index.php');
                }
            } catch (Throwable $error) {
                error_log('Programo admin: ' . $error->getMessage());
                $message = 'settings_save_error';
                http_response_code(500);
            }
        }
    }
} elseif ($method === 'GET') {
    if (!empty($_SESSION['settings_saved'])) {
        $message = 'settings_saved';
        $isSuccess = true;
        unset($_SESSION['settings_saved']);
    }
} else {
    header('Allow: GET, POST');
    abort_page(405, 'invalid_request');
}

$languages = [];
foreach (LANGUAGE_CODES as $code) {
    $languages[$code] = dictionary($code)['language_name'];
}
page_open('settings', true);
?>
<?php if ($message !== null): ?>
  <p class="notice<?= $isSuccess ? ' success' : '' ?>" role="<?= $isSuccess ? 'status' : 'alert' ?>"><?= e($message) ?></p>
<?php endif; ?>
<form action="index.php" method="post" class="settings-form">
  <?php csrf_field(); ?>
  <input type="hidden" name="revision" value="<?= h($snapshot['revision']) ?>">

  <fieldset>
    <legend><?= e('event_section') ?></legend>
    <div class="field-grid">
      <div class="field full-width">
        <label for="event_name"><?= e('event_name_label') ?></label>
        <input id="event_name" name="event_name" maxlength="150" value="<?= h($values['event_name']) ?>" required<?= field_attributes('event_name', $errors) ?>>
        <?php field_error('event_name', $errors); ?>
      </div>
      <div class="field">
        <label for="event_start"><?= e('start_date') ?></label>
        <?php date_control('event_start', $values['event_start'], $errors); ?>
        <?php field_error('event_start', $errors); ?>
      </div>
      <div class="field">
        <label for="event_end"><?= e('end_date') ?></label>
        <?php date_control('event_end', $values['event_end'], $errors); ?>
        <?php field_error('event_end', $errors); ?>
      </div>
    </div>
  </fieldset>

  <fieldset>
    <legend><?= e('calendar_section') ?></legend>
    <div class="field-grid">
      <div class="field full-width">
        <label for="ics_url"><?= e('calendar_url') ?></label>
        <input id="ics_url" name="ics_url" type="url" maxlength="2048" value="<?= h($values['ics_url']) ?>" required<?= field_attributes('ics_url', $errors, 'calendar-hint') ?>>
        <p id="calendar-hint" class="hint"><?= e('calendar_url_hint') ?></p>
        <?php field_error('ics_url', $errors); ?>
      </div>
      <div class="field">
        <label for="event_timezone"><?= e('timezone') ?></label>
        <select id="event_timezone" name="event_timezone" required<?= field_attributes('event_timezone', $errors) ?>>
          <?php
          if (!in_array($values['event_timezone'], timezone_options(), true)) {
              option('', tr('choose_timezone'), '');
          }
          foreach (timezone_options() as $zone) {
              option($zone, $zone, $values['event_timezone']);
          }
          ?>
        </select>
        <?php field_error('event_timezone', $errors); ?>
      </div>
      <div class="field">
        <label for="refresh_seconds"><?= e('refresh_interval_label') ?></label>
        <div class="unit-input">
          <input id="refresh_seconds" name="refresh_seconds" type="number" min="30" max="86400" step="1" value="<?= h($values['refresh_seconds']) ?>" required<?= field_attributes('refresh_seconds', $errors, 'refresh-hint') ?>>
          <span><?= e('seconds_unit') ?></span>
        </div>
        <p class="hint" id="refresh-hint"><?= e('refresh_interval_hint') ?></p>
        <?php field_error('refresh_seconds', $errors); ?>
      </div>
    </div>
  </fieldset>

  <fieldset>
    <legend><?= e('description_section') ?></legend>
    <div class="field-grid">
      <?php foreach (['description_limit_desktop', 'description_limit_mobile'] as $key): ?>
        <div class="field">
          <label for="<?= h($key) ?>"><?= e($key) ?></label>
          <input id="<?= h($key) ?>" name="<?= h($key) ?>" type="number" min="0" max="10000" step="1" value="<?= h($values[$key]) ?>" required<?= field_attributes($key, $errors, 'description-limit-hint') ?>>
          <?php field_error($key, $errors); ?>
        </div>
      <?php endforeach; ?>
    </div>
    <p class="hint" id="description-limit-hint"><?= e('description_limit_hint') ?></p>
  </fieldset>

  <fieldset>
    <legend><?= e('language_section') ?></legend>
    <div class="field-grid">
      <?php foreach (['frontend_language', 'backend_language'] as $key): ?>
        <div class="field">
          <label for="<?= h($key) ?>"><?= e($key) ?></label>
          <select id="<?= h($key) ?>" name="<?= h($key) ?>" required<?= field_attributes($key, $errors) ?>>
            <?php foreach ($languages as $code => $name) {
                option($code, $name, $values[$key]);
            } ?>
          </select>
          <?php field_error($key, $errors); ?>
        </div>
      <?php endforeach; ?>
    </div>
  </fieldset>

  <fieldset>
    <legend><?= e('organization_section') ?></legend>
    <div class="field-grid">
      <div class="field full-width">
        <label for="organizer_name"><?= e('organizer_name_label') ?></label>
        <input id="organizer_name" name="organizer_name" maxlength="200" value="<?= h($values['organizer_name']) ?>" required<?= field_attributes('organizer_name', $errors) ?>>
        <?php field_error('organizer_name', $errors); ?>
      </div>
      <div class="field full-width">
        <label for="impressum_url"><?= e('impressum_url_label') ?></label>
        <input id="impressum_url" name="impressum_url" type="url" maxlength="2048" value="<?= h($values['impressum_url']) ?>" required<?= field_attributes('impressum_url', $errors) ?>>
        <?php field_error('impressum_url', $errors); ?>
      </div>
    </div>
  </fieldset>

  <fieldset>
    <legend><?= e('source_section') ?></legend>
    <div class="field">
      <label for="source_code_url"><?= e('source_code_url_label') ?></label>
      <input id="source_code_url" name="source_code_url" type="url" maxlength="2048" value="<?= h($values['source_code_url']) ?>" required<?= field_attributes('source_code_url', $errors) ?>>
      <?php field_error('source_code_url', $errors); ?>
    </div>
    <p class="hint"><?= e('namespace_hint', ['namespace' => installation_namespace()]) ?></p>
  </fieldset>

  <div class="form-actions">
    <a class="secondary cancel-link" href="index.php"><?= e('discard_changes') ?></a>
    <button class="primary" type="submit"><?= e('save_changes') ?></button>
  </div>
</form>
<script src="js/datoj.js?v=1" defer></script>
<?php page_close(); ?>
