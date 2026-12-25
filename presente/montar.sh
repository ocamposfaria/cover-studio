#!/bin/bash
# Monta o kit numa pasta ou pendrive: presente/montar.sh /Volumes/PENDRIVE
# Os covers vêm de covers.txt, um nome de pasta por linha.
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
  # sem os mixes e vídeos pessoais, e sem a guitarra de comparação
  rsync -rt --exclude .DS_Store --exclude guitar_6s.wav \
    --exclude 'exported mixes/*' --exclude 'final video/*' \
    "$HOME/Music/Covers/$c" "$KIT/Covers/"
done < "$AQUI/covers.txt"
du -sh "$KIT"
