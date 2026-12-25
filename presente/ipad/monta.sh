#!/bin/bash
# Versão de iPad/iPhone. Gera em presente/ipad/saida/:
#   site/             a página (sem a carta e sem as músicas), para publicar em https
#   Feliz Natal.kit   a carta e as músicas, para mandar por AirDrop. Não publicar.
# "monta.sh site" gera só a página.
set -euo pipefail
cd "$(dirname "$0")"
python3 ../fichas.py
S=saida/site; rm -rf "$S"; mkdir -p "$S" saida/audio
cp ../app/{bichos,som,maquina}.js motor.js web.js manifest.webmanifest "$S/"
python3 ../app/icone.py saida/icone.png && sips -z 512 512 saida/icone.png --out "$S/icone.png" >/dev/null
python3 pacote.py "$S" "${1:-tudo}"
du -sh "$S" saida/*.kit 2>/dev/null
