#!/bin/bash
# Monta o kit numa pasta ou pendrive: presente/montar.sh /Volumes/PENDRIVE
# Os covers vêm de covers.txt, um nome de pasta por linha.
# LEVE=1 leva só a música sem guitarra e a guitarra (o que o app usa), para mandar por AirDrop.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
[ -d "${1:-}" ] || { echo "uso: $0 <pasta ou pendrive existente>"; exit 1; }
KIT="$1/Kit de Covers"
mkdir -p "$KIT/Covers" "$KIT/NAM" "$KIT/plugins"
"$AQUI/app/build.sh"
ditto -c -k --norsrc --keepParent "$AQUI/app/build/Feliz Natal.app" "$KIT/Feliz Natal.zip"
cp "$AQUI/instalar.command" "$AQUI/LEIA-ME.txt" "$KIT/"
chmod +x "$KIT/instalar.command"
for c in /Library/Audio/Plug-Ins/Components/NeuralAmpModeler.component \
         /Library/Audio/Plug-Ins/Components/TONE3000.component \
         "$HOME/Library/Audio/Plug-Ins/Components/Doubler.component"; do
  ditto -c -k --norsrc --keepParent "$c" "$KIT/plugins/$(basename "$c").zip"
done
rsync -rt --exclude .DS_Store "$HOME/Music/NAM/" "$KIT/NAM/"
while IFS= read -r c; do
  [ -n "$c" ] || continue
  echo "$c"
  rm -rf "${KIT:?}/Covers/$c"
  cp -cRp "$HOME/Music/Covers/$c" "$KIT/Covers/"   # clone: no mesmo disco quase não ocupa espaço
  # sem os mixes e vídeos pessoais (as pastas vão vazias), e sem a guitarra de comparação
  for p in "raw videos" "exported mixes" "final video"; do [ ! -d "$KIT/Covers/$c/$p" ] || find "$KIT/Covers/$c/$p" -mindepth 1 -delete; done
  find "$KIT/Covers/$c" \( -name .DS_Store -o -name guitar_6s.wav \) -delete
  if [ -n "${LEVE:-}" ]; then
    for s in drums bass vocals piano other; do rm -f "$KIT/Covers/$c/song and stems/stems/$s.wav"; done
  fi
done < "$AQUI/covers.txt"
# tamanho de cada arquivo, para o instalador saber se o kit chegou inteiro
rm -f "$KIT/lista.txt"; find "$KIT" -name .DS_Store -delete
(cd "$KIT" && find Covers NAM plugins "Feliz Natal.zip" -type f -exec stat -f '%z%t%N' {} +) > "$KIT/lista.txt.novo"
mv "$KIT/lista.txt.novo" "$KIT/lista.txt"
du -sh "$KIT"
