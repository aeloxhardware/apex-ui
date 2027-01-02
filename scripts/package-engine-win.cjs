// Empaquette le moteur de tranchage pour l'application Windows alpha (ADR 0009), dans build/engine-win/, embarqué par
// electron-builder en resources/engine/ :
//   python/    Python embeddable officiel (version et empreinte figées), paquets du `.venv` du moteur sans les outils de
//              développement, plus cryptography (en-tête chiffré du G-code)
//   cpp/lib/   noyau natif apex_core et apex_tetgen_worker, déjà construits dans le moteur (cpp/lib)
//   main.py …  sources du moteur suivies par git, sans tests ni modèles de test
//   node scripts/package-engine-win.cjs [dépôt du moteur]
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const JSZip = require('jszip');
const { engineDir } = require('../electron/engine-dir.cjs');

const PYTHON_VERSION = '3.14.7';
const PYTHON_SHA256 = 'd297e5ff019966817ad8502465176139f2d3d840fa4ed84b13bed399a6ab1f15';
const CRYPTOGRAPHY = 'cryptography==46.0.3';
const DEV_ONLY = /^(_?pytest|pluggy|iniconfig|pygments|py\.py|cmake|ninja|pybind11|matplotlib|mpl_toolkits|pylab\.py|_?plotly|narwhals|pil|pillow|pip|__pycache__)([-_.].*)?$/i;
const ENGINE_PATHS = ['main.py', 'slice_cli.py', 'LICENSE', 'core', 'element_aeolis', 'element_aequor', 'element_ardor',
  'element_arva', 'tetranet', 'file_io', 'config', 'res'];

const root = path.join(__dirname, '..');
const engine = path.resolve(process.argv[2] || engineDir());
const out = path.join(root, 'build', 'engine-win');
const pythonDir = path.join(out, 'python');
const sitePackages = path.join(pythonDir, 'Lib', 'site-packages');

async function unpackPython() {
  const url = `https://www.python.org/ftp/python/${PYTHON_VERSION}/python-${PYTHON_VERSION}-embed-amd64.zip`;
  const data = Buffer.from(await (await fetch(url)).arrayBuffer());
  const digest = crypto.createHash('sha256').update(data).digest('hex');
  if (digest !== PYTHON_SHA256) throw new Error(`Empreinte Python inattendue : ${digest}`);
  for (const entry of Object.values((await JSZip.loadAsync(data)).files)) {
    if (entry.dir) continue;
    const dest = path.join(pythonDir, entry.name);
    if (!dest.startsWith(pythonDir)) throw new Error(`Entrée d'archive suspecte : ${entry.name}`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, await entry.async('nodebuffer'));
  }
  // Le fichier ._pth fixe sys.path : bibliothèque standard, paquets, puis les sources du moteur.
  const tag = `python${PYTHON_VERSION.split('.').slice(0, 2).join('')}`;
  fs.writeFileSync(path.join(pythonDir, `${tag}._pth`), `${tag}.zip\n.\nLib\\site-packages\n..\nimport site\n`);
  // apex_core dépend de msvcp140.dll, que Python embeddable ne fournit pas.
  fs.copyFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'msvcp140.dll'), path.join(pythonDir, 'msvcp140.dll'));
}

function copyPackages() {
  const source = path.join(engine, '.venv', 'Lib', 'site-packages');
  fs.mkdirSync(sitePackages, { recursive: true });
  for (const name of fs.readdirSync(source)) {
    if (DEV_ONLY.test(name) || name.endsWith('.whl')) continue;
    fs.cpSync(path.join(source, name), path.join(sitePackages, name), {
      recursive: true,
      filter: (file) => path.basename(file) !== '__pycache__',
    });
  }
  const venvPython = path.join(engine, '.venv', 'Scripts', 'python.exe');
  execFileSync(venvPython, ['-m', 'pip', 'install', '--disable-pip-version-check', '--only-binary=:all:', '--no-compile', '--target', sitePackages, CRYPTOGRAPHY], { stdio: 'inherit' });
}

function copyEngine() {
  const files = execFileSync('git', ['-C', engine, 'ls-files', '-z', '--', ...ENGINE_PATHS], { encoding: 'utf8' })
    .split('\0')
    .filter((file) => file && !file.startsWith('res/test_models/') && !file.includes('/tests/'));
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    fs.copyFileSync(path.join(engine, file), path.join(out, file));
  }
  const lib = path.join(engine, 'cpp', 'lib');
  fs.mkdirSync(path.join(out, 'cpp', 'lib'), { recursive: true });
  const natives = fs.readdirSync(lib).filter((name) => /\.(pyd|exe)$/.test(name));
  if (!natives.some((name) => name.startsWith('apex_core'))) throw new Error(`Noyau natif introuvable dans ${lib}`);
  for (const name of natives) fs.copyFileSync(path.join(lib, name), path.join(out, 'cpp', 'lib', name));
}

async function main() {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(pythonDir, { recursive: true });
  await unpackPython();
  copyPackages();
  copyEngine();
  console.log(`Moteur empaqueté : ${out}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
