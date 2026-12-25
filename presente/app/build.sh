#!/bin/bash
# Compila "Feliz Natal.app" em presente/app/build/ (só precisa das Command Line Tools).
set -euo pipefail
cd "$(dirname "$0")"
python3 ../fichas.py
A="build/Feliz Natal.app"; rm -rf build; mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources"
for arq in arm64 x86_64; do swiftc -O -target $arq-apple-macos11.0 main.swift amp.swift tocador.swift -o build/$arq & done
wait
lipo -create build/arm64 build/x86_64 -output "$A/Contents/MacOS/FelizNatal"
cp index.html dados.js bichos.js som.js maquina.js "$A/Contents/Resources/"
python3 icone.py build/icone.png
mkdir build/i.iconset
for s in 16 32 128 256 512; do
  sips -z $s $s build/icone.png --out build/i.iconset/icon_${s}x$s.png >/dev/null
  sips -z $((s*2)) $((s*2)) build/icone.png --out build/i.iconset/icon_${s}x$s@2x.png >/dev/null
done
iconutil -c icns build/i.iconset -o "$A/Contents/Resources/icone.icns"
cat > "$A/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>FelizNatal</string>
<key>CFBundleIdentifier</key><string>cover-studio.feliz-natal</string>
<key>CFBundleName</key><string>Feliz Natal</string>
<key>CFBundleIconFile</key><string>icone</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>11.0</string>
<key>NSMicrophoneUsageDescription</key><string>Para ouvir a sua guitarra pela interface de áudio.</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
P
codesign --force -s - "$A"
codesign -v "$A" && lipo -archs "$A/Contents/MacOS/FelizNatal"
