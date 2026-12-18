<?php
declare(strict_types=1);

if (!defined('PROGRAMO_ADMIN')) {
    http_response_code(404);
    exit;
}

// La alŝutita bildo estas rekodita per GD; neniam konservu la originalan alŝuton.
function icon_png(GdImage $source, int $size): string
{
    $image = imagecreatetruecolor($size, $size);
    if ($image === false) {
        throw new RuntimeException('Ne eblis krei bildon.');
    }
    imagealphablending($image, false);
    imagesavealpha($image, true);
    imagefill($image, 0, 0, imagecolorallocatealpha($image, 0, 0, 0, 127));
    if (!imagecopyresampled($image, $source, 0, 0, 0, 0, $size, $size, imagesx($source), imagesy($source))) {
        throw new RuntimeException('Ne eblis adapti bildon.');
    }
    ob_start();
    try {
        $ok = imagepng($image, null, 6);
        $bytes = ob_get_contents();
        if (!$ok || !is_string($bytes) || $bytes === '') {
            throw new RuntimeException('Ne eblis kodigi bildon.');
        }
        return $bytes;
    } finally {
        ob_end_clean();
    }
}

function icon_ico(array $pngs): string
{
    // ICO kun pluraj PNG-koditaj bildoj.
    $header = pack('vvv', 0, 1, count($pngs));
    $offset = 6 + 16 * count($pngs);
    $entries = '';
    $body = '';
    foreach ($pngs as $size => $png) {
        $entries .= pack('CCCCvvVV', $size, $size, 0, 0, 1, 32, strlen($png), $offset);
        $body .= $png;
        $offset += strlen($png);
    }
    return $header . $entries . $body;
}

function icons_from_upload(mixed $upload): array
{
    if (!function_exists('imagecreatefrompng') || !function_exists('imagepng')) {
        throw new DomainException('icon_gd_required');
    }
    if (!is_array($upload) || ($upload['error'] ?? null) !== UPLOAD_ERR_OK
        || !is_string($upload['tmp_name'] ?? null) || !is_uploaded_file($upload['tmp_name'])) {
        throw new DomainException('icon_invalid_upload');
    }
    $path = $upload['tmp_name'];
    $length = filesize($path);
    if ($length === false || $length < 8 || $length > 2 * 1024 * 1024) {
        throw new DomainException('icon_invalid_upload');
    }
    $dimensions = @getimagesize($path);
    if ($dimensions === false || $dimensions[2] !== IMAGETYPE_PNG
        || $dimensions[0] !== $dimensions[1]
        || $dimensions[0] < 512 || $dimensions[0] > 2048) {
        throw new DomainException('icon_invalid_upload');
    }
    $source = @imagecreatefrompng($path);
    if ($source === false) {
        throw new DomainException('icon_invalid_upload');
    }
    $icons = [];
    foreach ([120, 180, 192, 512] as $size) {
        $icons[(string) $size] = base64_encode(icon_png($source, $size));
    }
    $small = [];
    foreach ([16, 32, 48] as $size) {
        $small[$size] = icon_png($source, $size);
    }
    $icons['ico'] = base64_encode(icon_ico($small));
    return $icons;
}

function update_icons(string $revision, ?array $icons): string
{
    global $privateDirectory, $currentAccount;
    return with_lock($privateDirectory, function (string $d) use ($revision, $icons, $currentAccount): string {
        if (account_by_version(accounts($d), $currentAccount['version'] ?? null) === null) {
            return 'signed_out';
        }
        if (!hash_equals(installation_icon_version(), $revision)) {
            return 'conflict';
        }
        $path = installation_icon_path();
        if (is_link($path)) {
            throw new RuntimeException('Nevalida bildsimbola dosiero.');
        }
        if (is_file($path)) {
            write_json($d . '/bildsimbolo-previous.json', read_json($path));
        }
        if ($icons !== null) {
            write_json($path, $icons);
        } elseif (is_file($path) && !unlink($path)) {
            throw new RuntimeException('Ne eblis restarigi la bildsimbolon.');
        }
        return 'saved';
    });
}
