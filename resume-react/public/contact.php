<?php
/**
 * asaflopez.com · contact.php
 *
 * Receives the contact form (name, email, message and the "botcheck" honeypot)
 * and mails it to the site owner. Always answers JSON: {"ok": true|false}.
 */

const TO   = 'asaf.eduardo@gmail.com';
const FROM = 'noreply@asaflopez.com';

function respond(bool $ok, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['ok' => $ok]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(false, 405);
}

// Rate limit per session: one message every 30 s
session_start();
$now = time();
if (isset($_SESSION['last_submit']) && ($now - $_SESSION['last_submit']) < 30) {
    respond(false, 429);
}

// Honeypot: silent success, so the bot believes it worked
if (!empty($_POST['botcheck'])) {
    respond(true);
}

function cut(string $v, int $max): string {
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}

function field(string $key, int $max): string {
    $v = $_POST[$key] ?? '';
    return is_string($v) ? cut(trim($v), $max) : '';
}

// Strip CR/LF/null from any value that reaches the mail headers
function clean_header(string $v): string {
    return trim(str_replace(["\r", "\n", "%0a", "%0d", "%0A", "%0D", "\0"], '', $v));
}

$name    = clean_header(strip_tags(field('name', 200)));
$email   = clean_header(field('email', 254));
$message = field('message', 5000); // body only; sent as plain text, so nothing to strip

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 422);
}

$subject = "asaflopez.com — new message from $name";

$body = implode("\n", [
    'New message from the contact form on asaflopez.com.',
    '',
    "Name:  $name",
    "Email: $email",
    '',
    'Message:',
    $message,
    '',
    'Date: ' . date('Y-m-d H:i T') . ' · IP: ' . ($_SERVER['REMOTE_ADDR'] ?? '-'),
]);

$headers = implode("\r\n", [
    'From: asaflopez.com <' . FROM . '>',
    "Reply-To: $email",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

if (mail(TO, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers)) {
    $_SESSION['last_submit'] = $now;
    respond(true);
}
respond(false, 500);
