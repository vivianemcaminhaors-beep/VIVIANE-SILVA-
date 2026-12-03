<?php
// Recebe fotos e vídeos do app de limpeza do Maré e guarda em uploads/AAAA-MM-DD/
header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('America/Sao_Paulo');
$TOKEN = 'TROQUE_A_CHAVE';
function fim($cod, $ok, $msg = '') { http_response_code($cod); echo json_encode(['ok' => $ok, 'msg' => $msg]); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fim(405, false, 'metodo');
if (!hash_equals($TOKEN, (string)($_POST['token'] ?? ''))) fim(403, false, 'chave');
$f = $_FILES['arquivo'] ?? null;
if (!$f || $f['error'] !== UPLOAD_ERR_OK) fim(400, false, 'arquivo');
if ($f['size'] > 100 * 1024 * 1024) fim(413, false, 'grande');
$ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
$permitidos = ['jpg' => ['image/jpeg'], 'jpeg' => ['image/jpeg'], 'mp4' => ['video/mp4'], 'webm' => ['video/webm'], 'mov' => ['video/quicktime', 'video/mp4']];
if (!isset($permitidos[$ext])) fim(415, false, 'tipo');
$mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
if (!in_array($mime, $permitidos[$ext], true)) fim(415, false, 'conteudo');
$dir = __DIR__ . '/uploads/' . date('Y-m-d');
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fim(500, false, 'pasta');
$base = preg_replace('/[^a-z0-9\-]/i', '', pathinfo($f['name'], PATHINFO_FILENAME));
$id = (string)($_POST['id'] ?? '');
$suf = $id !== '' ? substr(md5($id), 0, 8) : bin2hex(random_bytes(4));
$nome = ($base !== '' ? $base : 'arquivo') . '-' . $suf . '.' . $ext;
if (file_exists("$dir/$nome")) fim(200, true, $nome); // reenvio do mesmo arquivo: não duplica
if (!move_uploaded_file($f['tmp_name'], "$dir/$nome")) fim(500, false, 'salvar');
$linha = [date('c'), $nome, $_POST['comodo'] ?? '', $_POST['quando'] ?? '', $_POST['equipe'] ?? ''];
@file_put_contents(__DIR__ . '/uploads/registro.csv', implode(';', array_map(fn($x) => str_replace([';', "\n", "\r"], ' ', $x), $linha)) . "\n", FILE_APPEND | LOCK_EX);
// índice da limpeza (para o calendário da Viviane)
$ses = preg_replace('/[^A-Za-z0-9]/', '', (string)($_POST['sessao'] ?? ''));
$hd = __DIR__ . '/historico';
if (!is_dir($hd)) @mkdir($hd, 0755, true);
$ind = $hd . '/m-' . ($ses !== '' ? substr($ses, 0, 24) : 'sem-' . date('Y-m-d')) . '.jsonl';
@file_put_contents($ind, json_encode(['d' => date('Y-m-d'), 'n' => $nome, 'c' => (string)($_POST['comodo'] ?? ''), 'q' => (string)($_POST['quando'] ?? ''), 'e' => (string)($_POST['equipe'] ?? ''), 's' => mb_substr((string)($_POST['secao'] ?? ''), 0, 20), 'i' => mb_substr((string)($_POST['item'] ?? ''), 0, 120), 'h' => date('c')], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
fim(200, true, $nome);
