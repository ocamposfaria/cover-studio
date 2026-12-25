#!/bin/bash
# Instala o kit de covers neste Mac. Pode rodar de novo: não sobrescreve
# nenhum cover nem timbre que já exista.
set -euo pipefail
KIT="$(cd "$(dirname "$0")" && pwd)"
MUSIC="${KIT_MUSIC:-$HOME/Music}"
PLUGINS="${KIT_PLUGINS:-/Library/Audio/Plug-Ins/Components}"
# Os projetos guardam o caminho dos timbres no Mac onde foram feitos.
ORIGEM="${KIT_ORIGEM:-/Users/ocamposfaria/Music}"
APPS="${KIT_APPS:-/Applications}"
SUDO="${KIT_SUDO-sudo}"
trap 'echo; echo "❌ A instalação parou no meio. Pode rodar de novo: ela continua de onde parou."' ERR

copiar() {  # copia cada subpasta que ainda não existe; .parcial evita cópia pela metade
  local de="$1" para="$2" d nome
  mkdir -p "$para"
  for d in "$de"/*/; do
    nome="$(basename "$d")"
    if [ -e "$para/$nome" ]; then echo "   já existe: $nome"; continue; fi
    echo "   $nome"
    rm -rf "$para/.parcial"
    ditto "$d" "$para/.parcial"
    mv "$para/.parcial" "$para/$nome"
  done
}

if pgrep -xq GarageBand && [ -z "${KIT_TESTE:-}" ]; then
  echo "Feche o GarageBand e abra este instalador de novo."; exit 1
fi

echo "🎸 Copiando os timbres…";  copiar "$KIT/NAM" "$MUSIC/NAM"
echo "🎵 Copiando os covers (demora alguns minutos)…"; copiar "$KIT/Covers" "$MUSIC/Covers"

echo "🔌 Instalando os plugins. Digite a senha do Mac (ela não aparece na tela):"
$SUDO mkdir -p "$PLUGINS"
for z in "$KIT"/plugins/*.zip; do
  nome="$(basename "$z" .zip)"
  $SUDO rm -rf "$PLUGINS/$nome"
  $SUDO ditto -x -k "$z" "$PLUGINS"
  $SUDO xattr -cr "$PLUGINS/$nome"
  echo "   $nome"
done

echo "🎄 Instalando o app Feliz Natal…"
$SUDO rm -rf "$APPS/Feliz Natal.app"
$SUDO ditto -x -k "$KIT/Feliz Natal.zip" "$APPS"
$SUDO xattr -cr "$APPS/Feliz Natal.app"

if [ "$ORIGEM" != "$MUSIC" ] && [ ! -e "$ORIGEM/NAM" ]; then
  $SUDO mkdir -p "$ORIGEM"
  $SUDO ln -sfn "$MUSIC/NAM" "$ORIGEM/NAM"
fi
[ -n "${KIT_TESTE:-}" ] || killall -q AudioComponentRegistrar || true

echo; echo "✅ Pronto! O app Feliz Natal está em Aplicativos."
[ -n "${KIT_TESTE:-}" ] || open "$APPS/Feliz Natal.app"
