<?php
// Esqueci a senha: manda um link de uso único (30 min) para o e-mail guardado no site.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
date_default_timezone_set('America/Sao_Paulo');
function fim($c, $d) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fim(405, ['ok' => false, 'msg' => 'metodo']);
$dir = __DIR__ . '/limpeza';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fim(500, ['ok' => false, 'msg' => 'pasta']);
$rs = "$dir/reset.json";
$a = (string)($_POST['a'] ?? '');
if ($a === 'pedir') {
  $r = is_file($rs) ? (json_decode((string)file_get_contents($rs), true) ?: []) : [];
  if (!empty($r['pedido']) && time() - (int)$r['pedido'] < 60) fim(200, ['ok' => true]); // 1 pedido por minuto
  $em = is_file("$dir/email.txt") ? trim((string)file_get_contents("$dir/email.txt")) : '';
  $tok = bin2hex(random_bytes(24));
  file_put_contents($rs, json_encode(['th' => hash('sha256', $tok), 'exp' => time() + 1800, 'pedido' => time()]), LOCK_EX);
  if ($em !== '' && filter_var($em, FILTER_VALIDATE_EMAIL)) {
    $host = preg_replace('/[^A-Za-z0-9.\-]/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
    $url = 'https://' . $host . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/adm.html?reset=' . $tok;
    $msg = "Oi!\n\nPara criar uma nova senha da Área da administradora do Maré, abra o link abaixo (vale 30 minutos e só funciona uma vez):\n\n$url\n\nSe não foi você, ignore este e-mail.";
    @mail($em, '=?UTF-8?B?' . base64_encode('Nova senha · Área da administradora do Maré') . '?=', $msg, "Content-Type: text/plain; charset=UTF-8\r\nFrom: Maré <no-reply@$host>");
  }
  fim(200, ['ok' => true]); // sempre a mesma resposta: não revela nada
}
if ($a === 'trocar') {
  $tok = (string)($_POST['tok'] ?? ''); $nova = (string)($_POST['nova'] ?? '');
  if (strlen($nova) < 8 || strlen($nova) > 100) fim(400, ['ok' => false, 'msg' => 'curta']);
  $r = is_file($rs) ? (json_decode((string)file_get_contents($rs), true) ?: []) : [];
  if (empty($r['th']) || time() > (int)($r['exp'] ?? 0) || !hash_equals($r['th'], hash('sha256', $tok))) { sleep(2); fim(403, ['ok' => false, 'msg' => 'link']); }
  if (file_put_contents("$dir/senha.json", json_encode(['hash' => password_hash($nova, PASSWORD_DEFAULT), 'em' => date('c')]), LOCK_EX) === false) fim(500, ['ok' => false, 'msg' => 'salvar']);
  @unlink($rs);
  fim(200, ['ok' => true]);
}
fim(400, ['ok' => false, 'msg' => 'acao']);
