<?php
// Контактна форма: надсилає лист на вказану адресу. Змініть $to і $from на дані клієнта.
$to   = 'hello@miami.com';          // e-mail, куди приходять повідомлення
$from = 'noreply@' . preg_replace('/^www\./', '', $_SERVER['HTTP_HOST'] ?? 'example.com'); // адреса з домену сайту

header('Content-Type: application/json; charset=utf-8');
$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
function done($ok, $msg, $json) {
    if ($json) { http_response_code($ok ? 200 : 400); echo json_encode(['ok' => $ok, 'message' => $msg]); }
    else { header('Content-Type: text/html; charset=utf-8'); echo '<!doctype html><meta charset="utf-8"><p>' . htmlspecialchars($msg) . '</p><p><a href="./">Back</a></p>'; }
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') done(false, 'Invalid request.', $wantsJson);
if (!empty($_POST['website'])) done(true, 'Thank you!', $wantsJson); // honeypot: бот

$clean = function ($v) { return trim(str_replace(["\r", "\n"], ' ', (string)$v)); };
$name = $clean($_POST['name'] ?? ''); $email = $clean($_POST['email'] ?? '');
$interest = $clean($_POST['interest'] ?? ''); $message = trim((string)($_POST['message'] ?? ''));
if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) done(false, 'Please fill in all fields correctly.', $wantsJson);
if (mb_strlen($name) > 120 || mb_strlen($message) > 5000) done(false, 'Message is too long.', $wantsJson);

$subject = '=?UTF-8?B?' . base64_encode("MyBiKE: $interest from $name") . '?=';
$body = "Name: $name\nEmail: $email\nInterest: $interest\n\n$message\n";
$headers = "From: $from\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$sent = mail($to, $subject, $body, $headers);
done($sent, $sent ? 'Thank you!' : 'Could not send the message. Please email us directly.', $wantsJson);
