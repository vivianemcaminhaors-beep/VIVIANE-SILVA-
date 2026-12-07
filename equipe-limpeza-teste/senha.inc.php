<?php
// Senha atual da administradora: a trocada por "Esqueci a senha" vale mais que a original.
function hash_atual($padrao) {
  $f = __DIR__ . '/limpeza/senha.json';
  if (is_file($f)) { $j = json_decode((string)file_get_contents($f), true); if (is_array($j) && !empty($j['hash'])) return $j['hash']; }
  return $padrao;
}
