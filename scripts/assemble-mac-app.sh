#!/usr/bin/env bash
# Termine l'app macOS produite par `electron-builder --mac --dir` : ajoute les modules natifs de l'interface
# (native/build) et le moteur empaquete (scripts/package-engine-mac.sh), signe le tout en ad hoc puis
# produit le .dmg.
#
#   bash scripts/assemble-mac-app.sh <Apex Slicer.app> <moteur empaquete> <sortie.dmg>
#
# Signature ad hoc (« - ») : aucune identite Apple. Les Mac a puce Apple refusent tout code non signe, mais
# l'app n'est ni signee par un developpeur identifie ni notarisee : au premier lancement, macOS la bloque
# (clic droit > Ouvrir, ou `xattr -cr`), voir docs/MAC_BUILD.md. Utilise par .github/workflows/mac.yml.
set -euo pipefail

APP="$1"
ENGINE="$2"
DMG="$3"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RES="$APP/Contents/Resources"

echo "[mac-app] modules natifs de l'interface"
mkdir -p "$RES/native"
cp "$ROOT/native/build/apex_edit.node" "$ROOT/native/build/apex_gcode_to_polar" "$RES/native/"

echo "[mac-app] moteur"
rm -rf "$RES/engine"
cp -R "$ENGINE" "$RES/engine"

echo "[mac-app] signature ad hoc du code embarque (de l'interieur vers l'exterieur)"
find "$RES/engine" "$RES/native" -type f \( -name '*.so' -o -name '*.dylib' -o -name '*.node' -o -perm -u+x \) -print0 \
  | while IFS= read -r -d '' f; do
      if file -b "$f" | grep -q 'Mach-O'; then codesign --force --sign - "$f"; fi
    done
codesign --force --deep --sign - "$APP"
codesign --verify --deep --strict --verbose=2 "$APP"

echo "[mac-app] image disque"
STAGE="$(mktemp -d)"
cp -R "$APP" "$STAGE/"
ln -s /Applications "$STAGE/Applications"
rm -f "$DMG"
hdiutil create -volname "Apex Slicer" -srcfolder "$STAGE" -ov -format UDZO "$DMG"
echo "[mac-app] OK : $DMG ($(du -h "$DMG" | cut -f1))"
