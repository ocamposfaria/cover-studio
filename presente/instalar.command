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
GB_MIN=10.4.12   # versão que gravou os projetos
trap 'echo; echo "❌ A instalação parou no meio (linha $LINENO). Pode rodar de novo: ela continua de onde parou."' ERR

para() { echo; echo "❌ $1"; exit 1; }

echo "🔎 Conferindo o kit e este Mac…"
[ "$(sw_vers -productVersion | cut -d. -f1)" -ge 11 ] || para "O app precisa do macOS 11 ou mais novo. Atualize o Mac e tente de novo."
if [ -n "$SUDO" ]; then
  id -Gn | tr ' ' '\n' | grep -x admin >/dev/null || para "Este usuário não é administrador do Mac. Entre com o usuário administrador."
fi
if [ -z "${KIT_TESTE:-}" ] && pgrep -xq GarageBand; then para "Feche o GarageBand e abra este instalador de novo."; fi

# lista.txt tem o tamanho de cada arquivo: pega kit que chegou ou abriu pela metade
[ -f "$KIT/lista.txt" ] || para "Falta parte do kit. Apague a pasta e abra o zip de novo."
ruins=0
while IFS=$'\t' read -r tam arq; do
  [ "$(stat -f %z "$KIT/$arq" 2>/dev/null || echo falta)" = "$tam" ] || { ruins=$((ruins + 1)); echo "   incompleto: $arq"; }
done < "$KIT/lista.txt"
[ "$ruins" -eq 0 ] || para "$ruins arquivos não chegaram inteiros. Apague a pasta e abra o zip de novo."

# sem isto, a marca de "baixado da internet" passa do kit para o que for instalado, e até para a pasta Aplicativos
xattr -dr com.apple.quarantine "$KIT" 2>/dev/null || true

mkdir -p "$MUSIC"
# no mesmo disco a cópia é um clone do APFS e não ocupa espaço
precisa=8; [ "$(stat -f %d "$KIT")" != "$(stat -f %d "$MUSIC")" ] || precisa=1
livre=$(( $(df -k "$MUSIC" | tail -1 | awk '{print $4}') / 1048576 ))
[ "$livre" -ge "$precisa" ] || para "Pouco espaço: há $livre GB livres e preciso de $precisa GB."

copiar() {  # copia cada subpasta que ainda não existe; .parcial evita cópia pela metade
  local de="$1" para="$2" d nome
  mkdir -p "$para"
  for d in "$de"/*/; do
    d="${d%/}"; nome="$(basename "$d")"
    if [ -e "$para/$nome" ]; then echo "   já existe: $nome"; continue; fi
    echo "   $nome"
    rm -rf "$para/.parcial"
    cp -cRp "$d" "$para/.parcial" 2>/dev/null || { rm -rf "$para/.parcial"; ditto "$d" "$para/.parcial"; }
    xattr -dr com.apple.quarantine "$para/.parcial" 2>/dev/null || true
    mv "$para/.parcial" "$para/$nome"
  done
}

echo "🎸 Copiando os timbres…"; copiar "$KIT/NAM" "$MUSIC/NAM"
echo "🎵 Copiando os covers…";  copiar "$KIT/Covers" "$MUSIC/Covers"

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
[ -n "${KIT_TESTE:-}" ] || killall -q FelizNatal || true
$SUDO rm -rf "$APPS/Feliz Natal.app"
$SUDO ditto -x -k "$KIT/Feliz Natal.zip" "$APPS"
$SUDO xattr -cr "$APPS/Feliz Natal.app"

if [ "$ORIGEM" != "$MUSIC" ] && [ ! -e "$ORIGEM/NAM" ]; then
  $SUDO mkdir -p "$ORIGEM"
  $SUDO ln -sfn "$MUSIC/NAM" "$ORIGEM/NAM"
fi

echo "🔎 Conferindo a instalação…"
avisos=()
for p in Covers NAM; do
  for d in "$KIT/$p"/*/; do [ -d "$MUSIC/$p/$(basename "$d")" ] || avisos+=("Falta $p/$(basename "$d"). Rode o instalador de novo."); done
done
[ -d "$ORIGEM/NAM/" ] || avisos+=("Os projetos do GarageBand não vão achar os timbres.")
codesign --verify "$APPS/Feliz Natal.app" 2>/dev/null || avisos+=("O app não foi instalado direito. Rode o instalador de novo.")
if [ -z "${KIT_TESTE:-}" ]; then
  killall -q AudioComponentRegistrar || true; sleep 2
  auval -v aufx 1YEo SDAa >/dev/null 2>&1 || avisos+=("O Mac ainda não reconheceu o NeuralAmpModeler. Reinicie o Mac; se continuar, rode o instalador de novo.")
fi
GB="${KIT_GB:-/Applications/GarageBand.app}"
if [ ! -d "$GB" ]; then avisos+=("O GarageBand não está instalado. O app funciona sem ele; para gravar, baixe na App Store (é grátis).")
else
  v="$(defaults read "$GB/Contents/Info" CFBundleShortVersionString 2>/dev/null || echo 0)"
  [ "$(printf '%s\n%s\n' "$GB_MIN" "$v" | sort -V | sed -n 1p)" = "$GB_MIN" ] || avisos+=("O GarageBand é o $v e os projetos são do $GB_MIN. Se algum não abrir, atualize na App Store.")
fi

echo
if [ ${#avisos[@]} -eq 0 ]; then echo "✅ Pronto! Tudo conferido. O app Feliz Natal está em Aplicativos."
else echo "⚠️  Instalado, com avisos:"; printf '   • %s\n' "${avisos[@]}"; fi
[ -n "${KIT_TESTE:-}" ] || open "$APPS/Feliz Natal.app"
