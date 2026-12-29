<?php
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'method']);
  exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'json']);
  exit;
}

$text = trim((string)($data['text'] ?? ''));
if ($text === '' || strlen($text) > 3500) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'text']);
  exit;
}

$secretFile = '';
foreach ([dirname(__DIR__) . DIRECTORY_SEPARATOR . 'telegram.local.txt', __DIR__ . DIRECTORY_SEPARATOR . 'telegram.local.txt'] as $candidate) {
  if (is_file($candidate)) {
    $secretFile = $candidate;
    break;
  }
}
if ($secretFile === '') {
  http_response_code(503);
  echo json_encode(['ok' => false, 'error' => 'config']);
  exit;
}

$token = '';
$chatId = '';
foreach (file($secretFile, FILE_IGNORE_NEW_LINES) as $line) {
  $line = trim($line);
  if ($line === '' || $line[0] === '#') continue;
  if (strpos($line, 'token=') === 0) $token = trim(substr($line, 6));
  if (strpos($line, 'chat_id=') === 0) $chatId = trim(substr($line, 8));
}

if ($token === '' || $chatId === '') {
  http_response_code(503);
  echo json_encode(['ok' => false, 'error' => 'config']);
  exit;
}

$payload = http_build_query([
  'chat_id' => $chatId,
  'text' => $text,
  'disable_web_page_preview' => 'true',
]);

$context = stream_context_create([
  'http' => [
    'method' => 'POST',
    'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
    'content' => $payload,
    'timeout' => 12,
  ],
]);

$result = @file_get_contents('https://api.telegram.org/bot' . $token . '/sendMessage', false, $context);
$decoded = $result ? json_decode($result, true) : null;
if (!$decoded || empty($decoded['ok'])) {
  http_response_code(502);
  echo json_encode(['ok' => false, 'error' => 'telegram']);
  exit;
}

echo json_encode(['ok' => true]);
