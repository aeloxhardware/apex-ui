#!/usr/bin/env bash
# Empaquette le moteur de tranchage pour l'app macOS (Apple Silicon), dans le dossier que l'interface
# attend une fois installee : <app>/Contents/Resources/engine/apex-engine (electron/main.cjs, packagedEngineExe).
#
#   bash scripts/package-engine-mac.sh <depot du moteur> <dossier de sortie>
#
# Contenu produit :
#   python/       Python autonome (python-build-standalone, version et empreinte figees ci-dessous)
#   cpp/lib/      noyau natif apex_core*.so et apex_tetgen_worker, compiles par scripts/build_cpp.py du moteur
#   main.py ...   sources Python du moteur (fichiers suivis par git, sans tests, docs ni modeles de test)
#   apex-engine   lanceur : `apex-engine steps`, `apex-engine slice --request <requete.json>`
#
# Dependances : requirements.lock du moteur, empreintes verifiees (--require-hashes) ; les outils de
# developpement (tests, compilation, graphiques) sont retires apres la compilation du noyau.
# Utilise par .github/workflows/mac.yml ; voir docs/MAC_BUILD.md.
set -euo pipefail

ENGINE_DIR="$(cd "$1" && pwd)"
OUT="$2"

PBS_TAG="20261210"
PBS_FILE="cpython-3.13.18+${PBS_TAG}-aarch64-apple-darwin-install_only.tar.gz"
PBS_SHA256="0456916ef8313e4d40a058d37220d164f74826c2cae6f519d0b4329a8474c902"
PBS_URL="https://github.com/astral-sh/python-build-standalone/releases/download/${PBS_TAG}/${PBS_FILE//+/%2B}"

# Outils de developpement de requirements.lock, inutiles pour trancher (extras dev et scripts).
DEV_ONLY=(pytest pluggy iniconfig pygments cmake ninja pybind11 matplotlib plotly pymeshlab narwhals)

# Fichiers du moteur embarques : ce que main.py importe ou lit a l'execution.
ENGINE_PATHS=(main.py slice_cli.py LICENSE core element_aeolis element_aequor element_ardor element_arva
  tetranet file_io config res)

rm -rf "$OUT"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
PY="$OUT/python/bin/python3"

echo "[engine-mac] Python autonome ${PBS_FILE}"
ARCHIVE="$(mktemp -d)/python.tar.gz"
curl -fsSL --retry 3 "$PBS_URL" -o "$ARCHIVE"
echo "${PBS_SHA256}  ${ARCHIVE}" | shasum -a 256 -c -
tar -xzf "$ARCHIVE" -C "$OUT"

echo "[engine-mac] dependances figees (empreintes verifiees)"
"$PY" -m pip install --no-cache-dir --disable-pip-version-check --require-hashes -r "$ENGINE_DIR/requirements.lock"

echo "[engine-mac] noyau natif (clang)"
"$PY" "$ENGINE_DIR/scripts/build_cpp.py"

echo "[engine-mac] retrait des outils de developpement"
"$PY" -m pip uninstall -y --disable-pip-version-check "${DEV_ONLY[@]}"

echo "[engine-mac] sources du moteur"
git -C "$ENGINE_DIR" ls-files -z -- "${ENGINE_PATHS[@]}" ':(exclude)res/test_models' ':(exclude)*/tests/*' \
  | (cd "$ENGINE_DIR" && xargs -0 tar -cf -) | tar -xf - -C "$OUT"
mkdir -p "$OUT/cpp/lib"
cp "$ENGINE_DIR"/cpp/lib/apex_core*.so "$ENGINE_DIR/cpp/lib/apex_tetgen_worker" "$OUT/cpp/lib/"

cat > "$OUT/apex-engine" <<'LAUNCHER'
#!/bin/sh
# Lanceur du moteur empaquete (macOS) : Python autonome embarque, sources du moteur, noyau natif.
# -E -s : ni variables PYTHON*, ni paquets de l'utilisateur ; -B : rien n'est ecrit dans l'app (signee).
# Dossier de travail : le dossier temporaire, car le moteur y ecrit ses fichiers intermediaires (TetGen)
# et l'app peut etre en lecture seule.
here="$(cd "$(dirname "$0")" && pwd)"
export APEX_CPP_LIB_DIR="$here/cpp/lib" APEX_USE_CPP=1 PYTHONIOENCODING=utf-8 PYTHONUTF8=1
cd "${TMPDIR:-/tmp}" || exit 1
exec "$here/python/bin/python3" -E -s -B "$here/main.py" "$@"
LAUNCHER
chmod +x "$OUT/apex-engine"

# Bytecode precompile : l'app signee est en lecture seule, Python ne pourrait pas l'ecrire au premier lancement.
"$PY" -m compileall -q -j 0 "$OUT" -x '/python/' >/dev/null
"$PY" -m compileall -q -j 0 "$OUT/python/lib" >/dev/null || true

echo "[engine-mac] OK : $OUT ($(du -sh "$OUT" | cut -f1))"
