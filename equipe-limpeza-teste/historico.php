<?php
// Histórico das limpezas. A equipe grava a sessão (token); só a Viviane lê (senha).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
date_default_timezone_set('America/Sao_Paulo');
$TOKEN = 'TROQUE_A_CHAVE';
$SENHA_HASH = 'TROQUE_A_SENHA_HASH';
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
if ($a === 'lista') {
  if (!password_verify((string)($_POST['senha'] ?? ''), $SENHA_HASH)) { sleep(2); fim(403, ['ok' => false, 'msg' => 'senha']); }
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
