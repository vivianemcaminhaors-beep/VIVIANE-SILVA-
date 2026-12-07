<?php
// Configuração da limpeza (hóspedes, pet, berço, tipo): só a Viviane grava, a equipe só lê.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
date_default_timezone_set('America/Sao_Paulo');
$TOKEN = 'TROQUE_A_CHAVE';
$SENHA_HASH = 'TROQUE_A_SENHA_HASH';
require_once __DIR__ . '/senha.inc.php';
function fim($c, $d) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
if (!hash_equals($TOKEN, (string)($_REQUEST['token'] ?? ''))) fim(403, ['ok' => false, 'msg' => 'chave']);
$dir = __DIR__ . '/limpeza';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fim(500, ['ok' => false, 'msg' => 'pasta']);
$arq = "$dir/limpeza.json";
$padrao = ['definida' => false, 'hospedes' => 2, 'pet' => false, 'berco' => false, 'tipo' => 'padrao', 'data' => '', 'atualizado' => ''];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!password_verify((string)($_POST['senha'] ?? ''), hash_atual($SENHA_HASH))) { sleep(2); fim(403, ['ok' => false, 'msg' => 'senha']); }
  $h = (int)($_POST['hospedes'] ?? 0);
  if ($h < 1 || $h > 4) fim(400, ['ok' => false, 'msg' => 'hospedes']);
  $pet = ($_POST['pet'] ?? '') === 'sim';
  $berco = ($_POST['berco'] ?? '') === 'sim';
  $tipo = ($_POST['tipo'] ?? '') === 'detalhada' ? 'detalhada' : 'padrao';
  if ($pet) $tipo = 'detalhada';
  $cfg = ['definida' => true, 'hospedes' => $h, 'pet' => $pet, 'berco' => $berco, 'tipo' => $tipo, 'data' => trim(mb_substr((string)($_POST['data'] ?? ''), 0, 20)), 'equipe' => trim(mb_substr((string)($_POST['equipe'] ?? ''), 0, 60)), 'atualizado' => date('d/m/Y H:i')];
  if (file_put_contents($arq, json_encode($cfg, JSON_UNESCAPED_UNICODE), LOCK_EX) === false) fim(500, ['ok' => false, 'msg' => 'salvar']);
  fim(200, ['ok' => true, 'cfg' => $cfg]);
}
$cfg = is_file($arq) ? (json_decode((string)file_get_contents($arq), true) ?: $padrao) : $padrao;
fim(200, ['ok' => true, 'cfg' => $cfg]);
