// Essai RÉEL de la mise à jour (Windows) : un vrai exe Electron installé dans un dossier temporaire, le vrai code
// (update-flow, updater, update-apply), la vraie clé, et un faux GitHub local. Rien n'est publié, Apex installé n'est pas touché.
//   pnpm update:e2e      (à lancer avant chaque installateur ; environ 30 s, 1 Go temporaire, effacé à la fin)
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');
const { spawn } = require('node:child_process');
const { makeManifest } = require('./make-manifest.cjs');

const fromBuilder = createRequire(createRequire(require.resolve('electron-builder')).resolve('app-builder-lib'));
const asar = fromBuilder('@electron/asar');
const ROOT = path.join(__dirname, '../..');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'apex-update-e2e-'));
const at = (...parts) => path.join(work, ...parts);
const EXE = 'Apex Slicer.exe';
const releases = [];
let downloads = [];
let port = 0;

const mainScript = () => `
const { app } = require('electron'); const fs = require('node:fs'); const real = globalThis.fetch;
globalThis.fetch = (url, o) => real(String(url).replace('https://api.github.com', 'http://127.0.0.1:${port}/api'), o);
app.setPath('userData', ${JSON.stringify(at('user-data'))});
const log = (m) => fs.appendFileSync(${JSON.stringify(at('log.txt'))}, m + '\\n'); console.log = (...a) => log(a.join(' '));
app.whenReady().then(async () => {
  const version = require('./package.json').apexVersion;
  const relaunching = await require('./electron/update-flow.cjs').runStartupUpdate();
  if (!relaunching) { log('RUN ' + version); app.exit(0); }
});`;

/** Empaquette la version `version` de l'application d'essai dans app/. */
async function buildApp(version) {
  const src = at('src');
  fs.rmSync(src, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'electron'), path.join(src, 'electron'), { recursive: true, filter: (f) => !f.endsWith('.mp3') });
  const { apexUpdate } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  fs.writeFileSync(
    path.join(src, 'package.json'),
    JSON.stringify({ name: 'apex-update-e2e', main: 'main.cjs', apexVersion: version, apexUpdate }),
  );
  fs.writeFileSync(path.join(src, 'main.cjs'), mainScript());
  await asar.createPackage(src, at('app/resources/app.asar'));
}

function publish(previous) {
  const { version } = makeManifest({ source: at('app'), out: at('out'), previous });
  fs.renameSync(at('out'), at('pub', version));
  const assets = fs
    .readdirSync(at('pub', version))
    .map((name) => ({ name, browser_download_url: `http://127.0.0.1:${port}/${version}/${name}` }));
  releases.unshift({ tag_name: version, prerelease: true, draft: false, assets });
  return JSON.parse(fs.readFileSync(at('pub', version, 'update-manifest.json'), 'utf8'));
}

function serve(req, res) {
  const api = '/api/repos/aeloxhardware/apex/releases';
  if (req.url.startsWith(`${api}?`)) return res.end(JSON.stringify(releases));
  if (req.url.startsWith(`${api}/tags/`)) return res.end(JSON.stringify(releases.find((r) => req.url.endsWith(`/${r.tag_name}`))));
  const [, version, name] = req.url.split('/');
  if (!name.startsWith('update-manifest')) downloads.push(name);
  return fs.createReadStream(at('pub', version, name)).pipe(res);
}

/** Lance l'application installée et attend qu'une version démarre ; rend cette version et les chemins téléchargés. */
async function launch(manifest) {
  downloads = [];
  fs.writeFileSync(at('log.txt'), '');
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  delete env.ELECTRON_START_URL;
  spawn(at('inst', EXE), [], { env, stdio: 'ignore' });
  let log = '';
  for (let i = 0; i < 160 && !log.includes('RUN '); i++) {
    await new Promise((r) => setTimeout(r, 250));
    log = fs.readFileSync(at('log.txt'), 'utf8');
  }
  await new Promise((r) => setTimeout(r, 500)); // l'application se ferme
  const paths = downloads.map((sha) => manifest.files.find((f) => f.sha256 === sha)?.path ?? sha).sort();
  return { log, running: /RUN (\S+)/.exec(log)?.[1], paths: paths.join(', ') };
}

/** Comme launch, pendant qu'un autre programme (antivirus, sauvegarde…) tient app.asar sans permettre de le renommer. */
async function launchLocked(manifest) {
  const command = `$f = [IO.File]::Open('${at('inst/resources/app.asar')}', 'Open', 'Read', 'Read'); Start-Sleep 100`;
  const holder = spawn('powershell.exe', ['-NoProfile', '-Command', command], { stdio: 'ignore', windowsHide: true });
  await new Promise((r) => setTimeout(r, 1500));
  const result = await launch(manifest);
  holder.kill();
  return result;
}

let failures = 0;
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok   ' : 'ÉCHEC'} ${label} : ${actual}${ok ? '' : ` (attendu : ${expected})`}`);
}

async function install() {
  fs.cpSync(path.join(ROOT, 'node_modules/electron/dist'), at('app'), { recursive: true });
  fs.renameSync(at('app/electron.exe'), at('app', EXE));
  fs.writeFileSync(at('app/resources/obsolete.dat'), 'ancien');
  fs.mkdirSync(at('pub'));
  await buildApp('alpha-0.9.1');
  const manifest = publish(null);
  fs.cpSync(at('app'), at('inst'), { recursive: true });
  fs.mkdirSync(at('inst/.apex-update'));
  fs.writeFileSync(at('inst/.apex-update/installed-manifest.json'), JSON.stringify(manifest));
  return manifest;
}

async function scenarios() {
  const m1 = await install();
  fs.writeFileSync(at('app/resources/nouveau.dat'), 'nouveau');
  fs.rmSync(at('app/resources/obsolete.dat'));
  await buildApp('alpha-0.9.2');
  const m2 = publish(m1);
  const second = await launch(m2);
  check('mise à jour ordinaire, version lancée', second.running, 'alpha-0.9.2');
  check('  fichiers téléchargés', second.paths, 'resources/app.asar, resources/nouveau.dat');
  check('  fichier obsolète retiré', fs.existsSync(at('inst/resources/obsolete.dat')), false);

  const lock = spawn(
    at('inst', EXE),
    ['-e', "require('fs').openSync(process.argv[1]); setTimeout(() => {}, 60000)", at('inst/resources/app.asar')],
    { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, stdio: 'ignore' },
  );
  fs.appendFileSync(at('app', EXE), Buffer.alloc(16));
  await buildApp('alpha-0.9.3');
  const m3 = publish(m2);
  const third = await launch(m3);
  lock.kill();
  check("exe remplacé pendant qu'un process l'utilise, version lancée", third.running, 'alpha-0.9.3');
  check('  exe remplacé', fs.statSync(at('inst', EXE)).size, fs.statSync(at('app', EXE)).size);

  await buildApp('alpha-0.9.4');
  publish(m3);
  const locked = await launchLocked(m3);
  check('app.asar verrouillé par un autre programme, version lancée', locked.running, 'alpha-0.9.3');
  check('  un seul essai, pas de boucle', locked.log.match(/à télécharger/g)?.length, 1);
  check('  rien de modifié', fs.existsSync(at('inst/resources/app.asar.old')), false);

  fs.writeFileSync(at('pub/alpha-0.9.4/update-manifest.sig'), 'AAAA');
  const forged = await launch(m3);
  check('signature falsifiée, version lancée', forged.running, 'alpha-0.9.3');
  check('  refus journalisé', /Signature du manifeste invalide/.test(forged.log), true);
  check('  anciens fichiers nettoyés', fs.existsSync(at('inst', `${EXE}.old`)), false);
}

/** L'exe reste verrouillé un instant après la fermeture de l'application : quelques essais, puis on dit où est le reste. */
async function cleanup() {
  for (let i = 0; i < 20; i++) {
    try {
      fs.rmSync(work, { recursive: true, force: true });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  console.warn(`Dossier temporaire à effacer à la main : ${work}`);
}

const server = http.createServer(serve).listen(0, '127.0.0.1', async () => {
  port = server.address().port;
  try {
    await scenarios();
  } catch (err) {
    failures += 1;
    console.error(err);
  }
  await cleanup();
  process.exit(failures ? 1 : 0);
});
