<?php
// Histórico das limpezas. A equipe grava a sessão (token); só a Viviane lê (senha).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
date_default_timezone_set('America/Sao_Paulo');
$TOKEN = 'TROQUE_A_CHAVE';
$SENHA_HASH = 'TROQUE_A_SENHA_HASH';
require_once __DIR__ . '/senha.inc.php';
function fim($c, $d) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fim(405, ['ok' => false, 'msg' => 'metodo']);
$dir = __DIR__ . '/historico';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fim(500, ['ok' => false, 'msg' => 'pasta']);
$a = (string)($_POST['a'] ?? '');
if ($a === 'sessao') {
  if (!hash_equals($TOKEN, (string)($_POST['token'] ?? ''))) fim(403, ['ok' => false, 'msg' => 'chave']);
  $id = preg_replace('/[^A-Za-z0-9]/', '', (string)($_POST['id'] ?? ''));
  if ($id === '' || strlen($id) > 24) fim(400, ['ok' => false, 'msg' => 'id']);
  $arq = "$dir/s-$id.json";
  $fp = fopen($arq, 'c+');
  if (!$fp || !flock($fp, LOCK_EX)) fim(500, ['ok' => false, 'msg' => 'salvar']);
  $at = json_decode((string)stream_get_contents($fp), true) ?: [];
  $dados = json_decode((string)($_POST['dados'] ?? ''), true);
  if (!is_array($dados) || strlen((string)($_POST['dados'] ?? '')) > 20000) $dados = $at['dados'] ?? [];
  $ini = substr((string)($_POST['inicio'] ?? ''), 0, 40);
  $fimv = substr((string)($_POST['fim'] ?? ''), 0, 40);
  $novo = ['id' => $id, 'inicio' => $at['inicio'] ?? $ini, 'fim' => $fimv !== '' ? $fimv : ($at['fim'] ?? ''), 'equipe' => mb_substr((string)($_POST['equipe'] ?? ''), 0, 80), 'dados' => $dados, 'recebido' => date('c')];
  ftruncate($fp, 0); rewind($fp); fwrite($fp, json_encode($novo, JSON_UNESCAPED_UNICODE)); fflush($fp); flock($fp, LOCK_UN); fclose($fp);
  fim(200, ['ok' => true]);
}

function senha_ok() { global $SENHA_HASH; if (!password_verify((string)($_POST['senha'] ?? ''), hash_atual($SENHA_HASH))) { sleep(2); fim(403, ['ok' => false, 'msg' => 'senha']); } }
if ($a === 'arq') { // entrega foto/vídeo só com a senha da administradora
  senha_ok();
  $d = (string)($_POST['d'] ?? ''); $n = (string)($_POST['n'] ?? '');
  if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) || !preg_match('/^[A-Za-z0-9._-]+$/', $n) || strpos($n, '..') !== false) fim(400, ['ok' => false, 'msg' => 'nome']);
  $f = __DIR__ . "/uploads/$d/$n";
  if (!is_file($f)) fim(404, ['ok' => false, 'msg' => 'nao']);
  $tipos = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'mp4' => 'video/mp4', 'webm' => 'video/webm', 'mov' => 'video/quicktime'];
  $e = strtolower(pathinfo($n, PATHINFO_EXTENSION));
  if (!isset($tipos[$e])) fim(415, ['ok' => false, 'msg' => 'tipo']);
  header_remove('Content-Type'); header('Content-Type: ' . $tipos[$e]); header('Content-Length: ' . filesize($f)); header('X-Content-Type-Options: nosniff'); header('Cache-Control: private, max-age=3600');
  readfile($f); exit;
}
if ($a === 'apagar') { // a administradora apaga uma mídia ou uma limpeza inteira
  senha_ok();
  $id = preg_replace('/[^A-Za-z0-9]/', '', (string)($_POST['id'] ?? ''));
  if ($id === '') fim(400, ['ok' => false, 'msg' => 'id']);
  $mi = "$dir/m-$id.jsonl";
  $n = (string)($_POST['n'] ?? '');
  if ($n !== '') { // só uma mídia
    if (!preg_match('/^[A-Za-z0-9._-]+$/', $n) || strpos($n, '..') !== false) fim(400, ['ok' => false, 'msg' => 'nome']);
    $mant = [];
    if (is_file($mi)) foreach (file($mi, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) { $x = json_decode($l, true); if (!$x) continue; if (($x['n'] ?? '') === $n) { @unlink(__DIR__ . '/uploads/' . preg_replace('/[^0-9-]/', '', (string)($x['d'] ?? '')) . '/' . $n); continue; } $mant[] = $l; }
    file_put_contents($mi, $mant ? implode("\n", $mant) . "\n" : '', LOCK_EX);
    fim(200, ['ok' => true]);
  }
  if (is_file($mi)) foreach (file($mi, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) { $x = json_decode($l, true); if ($x && !empty($x['n']) && preg_match('/^[A-Za-z0-9._-]+$/', $x['n'])) @unlink(__DIR__ . '/uploads/' . preg_replace('/[^0-9-]/', '', (string)($x['d'] ?? '')) . '/' . $x['n']); }
  @unlink($mi); @unlink("$dir/s-$id.json");
  fim(200, ['ok' => true]);
}
if ($a === 'lista') {
  if (!password_verify((string)($_POST['senha'] ?? ''), hash_atual($SENHA_HASH))) { sleep(2); fim(403, ['ok' => false, 'msg' => 'senha']); }
  $out = [];
  foreach (glob("$dir/s-*.json") ?: [] as $f) {
    $s = json_decode((string)file_get_contents($f), true);
    if (!is_array($s) || empty($s['id'])) continue;
    $m = [];
    $mi = "$dir/m-" . $s['id'] . '.jsonl';
    if (is_file($mi)) foreach (file($mi, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) { $x = json_decode($l, true); if ($x) $m[] = $x; }
    $s['midia'] = $m;
    $out[] = $s;
  }
  usort($out, fn($x, $y) => strcmp((string)$y['inicio'], (string)$x['inicio']));
  fim(200, ['ok' => true, 'sessoes' => array_slice($out, 0, 500)]);
}
fim(400, ['ok' => false, 'msg' => 'acao']);
