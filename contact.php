<?php
// © 2026 Filigrana Digital. Alle rettigheter forbeholdt. All rights reserved. Unauthorised copying or reuse is prohibited.
// Контактна форма: надсилає лист на вказану адресу. Змініть $to і $from на дані клієнта.
$to   = 'hello@mybike.no';          // e-mail, куди приходять повідомлення
$from = 'noreply@' . preg_replace('/^www\./', '', $_SERVER['HTTP_HOST'] ?? 'example.com'); // адреса з домену сайту

header('Content-Type: application/json; charset=utf-8');
$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
function done($ok, $msg, $json) {
    if ($json) { http_response_code($ok ? 200 : 400); echo json_encode(['ok' => $ok, 'message' => $msg]); }
    else { header('Content-Type: text/html; charset=utf-8'); echo '<!doctype html><meta charset="utf-8"><p>' . htmlspecialchars($msg) . '</p><p><a href="./">Tilbake</a></p>'; }
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') done(false, 'Ugyldig forespørsel.', $wantsJson);
if (!empty($_POST['website'])) done(true, 'Takk!', $wantsJson); // honeypot: бот

$clean = function ($v) { return trim(str_replace(["\r", "\n"], ' ', (string)$v)); };
$name = $clean($_POST['name'] ?? ''); $email = $clean($_POST['email'] ?? '');
$interest = $clean($_POST['interest'] ?? ''); $message = trim((string)($_POST['message'] ?? ''));
if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) done(false, 'Fyll ut alle feltene riktig.', $wantsJson);
if (mb_strlen($name) > 120 || mb_strlen($message) > 5000) done(false, 'Meldingen er for lang.', $wantsJson);

$subject = '=?UTF-8?B?' . base64_encode("MyBiKE: $interest from $name") . '?=';
$body = "Name: $name\nEmail: $email\nInterest: $interest\n\n$message\n";
$headers = "From: $from\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$sent = mail($to, $subject, $body, $headers);
done($sent, $sent ? 'Takk!' : 'Kunne ikke sende meldingen. Send oss gjerne en e-post direkte.', $wantsJson);
