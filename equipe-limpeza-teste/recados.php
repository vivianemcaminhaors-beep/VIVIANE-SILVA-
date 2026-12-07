<?php
// Lousa de recados do app de limpeza do Maré: todos com a chave podem ler, criar, editar e apagar.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
date_default_timezone_set('America/Sao_Paulo');
$TOKEN = 'TROQUE_A_CHAVE';
function fim($c, $d) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
if (!hash_equals($TOKEN, (string)($_REQUEST['token'] ?? ''))) fim(403, ['ok' => false, 'msg' => 'chave']);
$dir = __DIR__ . '/recados';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fim(500, ['ok' => false, 'msg' => 'pasta']);
$arq = "$dir/recados.json";
$lock = fopen("$dir/trava.lock", 'c');
flock($lock, LOCK_EX);
$itens = is_file($arq) ? (json_decode((string)file_get_contents($arq), true) ?: []) : [];
function log_($acao, $autor, $id, $antes, $depois) {
  global $dir;
  @file_put_contents("$dir/historico.log", json_encode(['quando' => date('c'), 'acao' => $acao, 'autor' => $autor, 'id' => $id, 'antes' => $antes, 'depois' => $depois], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND);
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $a = (string)($_POST['a'] ?? '');
  $autor = trim(mb_substr((string)($_POST['autor'] ?? ''), 0, 40));
  $texto = trim(mb_substr((string)($_POST['texto'] ?? ''), 0, 1000));
  $id = (string)($_POST['id'] ?? '');
  $agora = date('d/m/Y H:i');
  if ($autor === '') fim(400, ['ok' => false, 'msg' => 'nome']);
  if ($a === 'add') {
    if ($texto === '') fim(400, ['ok' => false, 'msg' => 'texto']);
    if (count($itens) >= 100) fim(400, ['ok' => false, 'msg' => 'cheio']);
    $novo = ['id' => bin2hex(random_bytes(6)), 'texto' => $texto, 'autor' => $autor, 'criado' => $agora];
    array_unshift($itens, $novo);
    log_('add', $autor, $novo['id'], '', $texto);
  } elseif ($a === 'edit' || $a === 'del') {
    $pos = null;
    foreach ($itens as $i => $it) if ($it['id'] === $id) $pos = $i;
    if ($pos === null) fim(404, ['ok' => false, 'msg' => 'nao_achei']);
    if ($a === 'edit') {
      if ($texto === '') fim(400, ['ok' => false, 'msg' => 'texto']);
      log_('edit', $autor, $id, $itens[$pos]['texto'], $texto);
      $itens[$pos]['texto'] = $texto; $itens[$pos]['por'] = $autor; $itens[$pos]['editado'] = $agora;
    } else {
      log_('del', $autor, $id, $itens[$pos]['texto'], '');
      array_splice($itens, $pos, 1);
    }
  } else fim(400, ['ok' => false, 'msg' => 'acao']);
  file_put_contents($arq, json_encode($itens, JSON_UNESCAPED_UNICODE));
}
fim(200, ['ok' => true, 'itens' => array_values($itens)]);
