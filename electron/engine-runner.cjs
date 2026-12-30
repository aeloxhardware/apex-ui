// Appel du moteur de tranchage (contrat C2/C3, apex/integration/RULES.md §5) : sous-processus
// `<moteur> slice --request <requete.json>` et `<moteur> steps`. Le moteur n'est jamais lié dans
// Electron ; on échange des fichiers et des lignes de texte. Progression = lignes JSON de la sortie
// d'erreur du moteur, rien d'autre (jamais de minuterie). Résultat = dernière ligne de la sortie standard.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawn, execFile } = require('node:child_process');
const { saveSliceFailure } = require('./slice-log.cjs');

/** Dossier du moteur : APEX_ENGINE_DIR, sinon le dépôt voisin `slicer_engine` (développement) : à côté du
 * dossier du projet (`slicer_ux/`) ou dans celui-ci, selon l'agencement du poste. */
function engineDir() {
  if (process.env.APEX_ENGINE_DIR) return process.env.APEX_ENGINE_DIR;
  const candidates = [
    path.join(__dirname, '..', '..', '..', 'slicer_engine'),
    path.join(__dirname, '..', '..', 'slicer_engine'),
  ];
  return candidates.find((dir) => fs.existsSync(path.join(dir, 'main.py'))) ?? candidates[1];
}

/** Moteur empaqueté sous Windows (ADR 0009) : `resources/engine/` avec son Python embarqué et ses sources. Le dossier de
 * travail est le dossier temporaire : le moteur y écrit (TetGen) et l'application peut être en lecture seule. */
function bundledCommand(packagedExe) {
  if (!packagedExe) return null;
  const root = path.dirname(packagedExe);
  const python = path.join(root, 'python', 'python.exe');
  if (!fs.existsSync(python)) return null;
  return { command: python, args: ['-B', '-u', '-X', 'utf8', path.join(root, 'main.py')], cwd: os.tmpdir(), root };
}

/**
 * Commande du moteur. Aujourd'hui `python main.py` (environnement `.venv` du moteur s'il existe) ;
 * dans une version publiée ce sera un exécutable natif sans Python (RULES §5.1) : seul cet endroit changera.
 */
function engineCommand(packagedExe) {
  if (packagedExe && fs.existsSync(packagedExe)) return { command: packagedExe, args: [], cwd: path.dirname(packagedExe) };
  const bundled = bundledCommand(packagedExe);
  if (bundled) return bundled;
  const dir = engineDir();
  const venv = process.platform === 'win32'
    ? path.join(dir, '.venv', 'Scripts', 'python.exe')
    : path.join(dir, '.venv', 'bin', 'python');
  if (!fs.existsSync(path.join(dir, 'main.py'))) {
    throw new Error(`Moteur de tranchage introuvable : ${dir} (variable APEX_ENGINE_DIR).`);
  }
  return { command: fs.existsSync(venv) ? venv : 'python', args: ['main.py'], cwd: dir };
}

/**
 * Dossier du module natif `apex_core` : APEX_ENGINE_CPP_LIB, sinon la construction locale du moteur
 * (`cpp/build_dev/lib`, ignorée par git, qui suit le code), sinon `cpp/lib`. Le moteur retombe sinon en
 * silence sur Python (très lent, et pas le chemin mesuré) : voir `requireNative`.
 */
function nativeLibDir(dir) {
  const candidates = [process.env.APEX_ENGINE_CPP_LIB, path.join(dir, 'cpp', 'build_dev', 'lib'), path.join(dir, 'cpp', 'lib')];
  return candidates.find((c) => c && fs.existsSync(c) && fs.readdirSync(c).some((f) => /^apex_core.*\.(pyd|so)$/.test(f))) ?? null;
}

/** Le moteur est toujours lancé avec son noyau C++ (décision de l'utilisateur, 2026-10-27). */
function childEnv(root) {
  const env = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', PYTHONUNBUFFERED: '1', APEX_USE_CPP: '1' };
  const lib = root ? nativeLibDir(root) : null;
  if (lib) env.APEX_CPP_LIB_DIR = lib;
  return env;
}

let nativeChecked = null;

/**
 * Vérifie une fois que le noyau natif est bien chargé ET activé dans le moteur. Sans cela, le moteur
 * tranche en Python sans le dire : on refuse plutôt que de produire un résultat par un autre chemin.
 */
function requireNative({ command, args, cwd, root = cwd }) {
  if (nativeChecked) return nativeChecked;
  nativeChecked = new Promise((resolve, reject) => {
    const code = "import sys; sys.path.insert(0, '.'); from core import _cpp; print('NATIVE' if _cpp.available() else 'OFF:' + str(_cpp.load_error()))";
    const py = args.length ? [command, ['-c', code]] : null;  // exécutable natif livré : le noyau y est intégré
    if (!py) return resolve(true);
    execFile(py[0], py[1], { cwd, env: childEnv(root), windowsHide: true }, (err, stdout, stderr) => {
      const out = String(stdout).trim();
      if (!err && out === 'NATIVE') return resolve(true);
      nativeChecked = null;  // on réessaie au prochain tranchage (le module a pu être construit entre-temps)
      reject(new Error(`Noyau C++ du moteur indisponible (${out || err?.message || String(stderr).trim().slice(-200)}). `
        + 'Construire : python scripts/build_cpp.py --dev dans le dépôt du moteur.'));
    });
  });
  return nativeChecked;
}

/** Arrête le processus et ses enfants (TetGen tourne dans un sous-processus). */
function killTree(child) {
  if (!child || child.exitCode !== null || child.killed) return;
  if (process.platform === 'win32') {
    execFile('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true }, () => {});
  } else {
    try { child.kill('SIGKILL'); } catch { /* déjà terminé */ }
  }
}

/**
 * Liste des étapes (C3) : `{ contract, steps: [{ slug, label }] }`. `algorithm` (« element-aeolis »…) demande
 * celles d'un autre algorithme que le chemin par défaut (R-026) ; la réponse porte alors `algorithm`.
 */
function listSteps(packagedExe, algorithm) {
  const { command, args, cwd, root = cwd } = engineCommand(packagedExe);
  if (algorithm !== undefined && algorithm !== null && !/^[a-z0-9-]+$/.test(String(algorithm))) {
    return Promise.reject(new Error('Algorithme invalide.'));
  }
  const extra = algorithm ? ['--algorithm', String(algorithm)] : [];
  return new Promise((resolve, reject) => {
    execFile(command, [...args, 'steps', ...extra], { cwd, env: childEnv(root), windowsHide: true, maxBuffer: 1 << 20 }, (err, stdout) => {
      if (err) return reject(new Error(`Le moteur n'a pas pu lister ses étapes : ${err.message}`));
      try { resolve(JSON.parse(stdout.trim().split(/\r?\n/).pop())); } catch { reject(new Error('Liste des étapes illisible.')); }
    });
  });
}

let current = null;

function cancelSlice() {
  if (!current) return false;
  current.cancelled = true;
  killTree(current.child);
  return true;
}

/**
 * Aperçu du maillage tétraédrique (Element Ardor, `core/preview.py` du moteur) : le moteur l'écrit en float32 dans le
 * dossier du tranchage ; il est lu ici et transmis tel quel (n tétraèdres x 4 sommets x 3, repère moteur Z vers le
 * haut). Un fichier hors du dossier, absent ou mal dimensionné est ignoré : ce n'est qu'une animation.
 */
/** Fichier d'aperçu écrit par le moteur : lu seulement s'il est dans le dossier du tranchage, sinon null. */
function readPreviewFile(event, dir) {
  const file = path.resolve(String(event.path ?? ''));
  const same = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
  return same(path.dirname(file), path.resolve(dir)) ? fs.readFileSync(file) : null;
}

function forwardTetMesh(event, dir, onEvent) {
  try {
    const bytes = readPreviewFile(event, dir);
    if (!bytes) return;
    if (bytes.byteLength === 0 || bytes.byteLength % 48 !== 0) return;
    const coords = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    const seconds = Number(event.seconds);
    onEvent?.({
      type: 'tet_mesh', coords, total: Number(event.total) || coords.length / 12,
      seconds: Number.isFinite(seconds) && seconds >= 0 ? seconds : null,
      mesher: typeof event.mesher === 'string' ? event.mesher : null,
    });
  } catch { /* aperçu seulement */ }
}

/**
 * Aperçu du champ de chaleur (Element Ardor, `core/preview.py`) : n x 7 float32 (centre, valeur, gradient) ; le point de
 * départ de la chaleur vient dans la ligne elle-même.
 */
function forwardField(event, dir, onEvent) {
  try {
    const bytes = readPreviewFile(event, dir);
    const start = Array.isArray(event.start) ? event.start.map(Number) : [];
    if (!bytes || bytes.byteLength === 0 || bytes.byteLength % 28 !== 0 || start.length !== 3 || !start.every(Number.isFinite)) return;
    const samples = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    onEvent?.({ type: 'field', samples, start });
  } catch { /* aperçu seulement */ }
}

/**
 * Tranche un maillage.
 * @param request { contract, stl: Uint8Array, params?, gcode_params?, name? }
 * @param options { packagedExe, onEvent(event), logRoot }  `onEvent` reçoit les lignes {type:'step'|'log',…} du moteur ;
 *   `logRoot` : dossier où garder la trace d'un tranchage en échec (voir slice-log.cjs).
 * @returns { result, gcodeText }  `result` : objet résultat du moteur (status 'ok' ou refus/erreur typés).
 */
async function runSlice(request, { packagedExe, onEvent, logRoot }) {
  if (current) throw new Error('Un tranchage est déjà en cours.');
  const { contract, stl, params, gcode_params: gcodeParams, name, algorithm } = request ?? {};
  if (!Number.isInteger(contract) || !(stl instanceof Uint8Array) || stl.byteLength === 0) {
    throw new Error('Requête de tranchage invalide.');
  }
  const engine = engineCommand(packagedExe);
  const { command, args, cwd, root = cwd } = engine;
  await requireNative(engine);
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'apex-slice-'));
  const state = { child: null, cancelled: false };
  current = state;
  try {
    const mesh = path.join(dir, 'plateau.stl');
    await fs.promises.writeFile(mesh, stl);
    const requestFile = path.join(dir, 'requete.json');
    const outName = (typeof name === 'string' && /^[\w .()-]+\.gcode$/i.test(name)) ? name : 'plateau.gcode';
    if (algorithm !== undefined && !/^[a-z0-9-]+$/.test(String(algorithm))) throw new Error('Algorithme invalide.');
    // `algorithm` (R-024) n'est écrit que s'il est donné : sans lui, le moteur prend Element Ardor. Avec Element Aeolis
    // il refuse `gcode_params` (G-code cartésien, pas de pivot) : la clé est alors absente, pas vide.
    const aeolis = algorithm === 'element-aeolis';
    await fs.promises.writeFile(requestFile, JSON.stringify({
      contract, mesh, output_dir: dir, output_name: outName,
      ...(algorithm ? { algorithm } : {}),
      params: params ?? {}, ...(aeolis ? {} : { gcode_params: gcodeParams ?? {} }),
    }), 'utf8');

    const { stdout, stderr, code, tail } = await new Promise((resolve, reject) => {
      // stdin fermé : le moteur n'a rien à demander (exécution entièrement automatique).
      const child = spawn(command, [...args, 'slice', '--request', requestFile], {
        cwd, env: childEnv(root), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
      });
      state.child = child;
      let out = '';
      let err = '';
      let rest = '';
      const tailLines = [];
      child.stdout.setEncoding('utf8').on('data', (chunk) => { out += chunk; });
      child.stderr.setEncoding('utf8').on('data', (chunk) => {
        err += chunk;
        const lines = (rest + chunk).split(/\r?\n/);
        rest = lines.pop();
        for (const line of lines) {
          if (!line) continue;
          let event = null;
          if (line.startsWith('{')) { try { event = JSON.parse(line); } catch { /* journal libre */ } }
          if (event && (event.type === 'step' || event.type === 'substep' || event.type === 'log')) onEvent?.(event);
          else if (event && event.type === 'tet_mesh') forwardTetMesh(event, dir, onEvent);
          else if (event && event.type === 'field') forwardField(event, dir, onEvent);
          else { tailLines.push(line); if (tailLines.length > 20) tailLines.shift(); }
        }
      });
      child.on('error', reject);
      child.on('close', (exit) => resolve({ stdout: out, stderr: err, code: exit, tail: tailLines }));
    });

    if (state.cancelled) return { result: { status: 'cancelled', message: 'Tranchage annulé.' }, gcodeText: null };
    let result = null;
    try { result = JSON.parse(stdout.trim().split(/\r?\n/).pop()); } catch { /* plantage sans résultat */ }
    if (!result) {
      result = { status: 'error', message: `Le moteur s'est arrêté sans résultat (code ${code}).`, log: tail.join('\n') };
    }
    result.exit_code = code;
    if (logRoot && result.status !== 'ok') result.log_file = saveSliceFailure({ root: logRoot, workDir: dir, stderr, result });
    let gcodeText = null;
    if (result.status === 'ok' && result.gcode) gcodeText = await fs.promises.readFile(result.gcode, 'utf8');
    // Régions (R-048), facultatif : lu avant que le dossier de travail soit effacé ; un fichier illisible n'échoue pas le tranchage.
    let regionsText = null;
    if (result.status === 'ok' && result.regions_file) regionsText = await fs.promises.readFile(result.regions_file, 'utf8').catch(() => null);
    return { result, gcodeText, regionsText };
  } finally {
    current = null;
    fs.promises.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

module.exports = { runSlice, cancelSlice, listSteps, bundledCommand };
