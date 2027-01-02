// Prépare les assets de mise à jour d'une release GitHub (publiée depuis le dépôt `apex`, cf. RULES §4.3) :
//   node scripts/update/make-manifest.cjs <dossier win-unpacked> (--first | --previous update-manifest.json) [--out dossier]
// Écrit dans --out (défaut release/update) : update-manifest.json, update-manifest.sig (Ed25519, clé privée
// ~/.apex/update-private.pem ou APEX_UPDATE_KEY) et UN asset par fichier NOUVEAU, nommé par son SHA-256.
// --previous : manifeste de la release précédente (le dernier publié) ; seuls les fichiers dont le contenu a changé
// sont copiés (les autres gardent le `src` de la release qui les héberge).
// --first : toute première release, celle de l'installateur ; aucun fichier n'est publié, les installations les ont déjà.
// L'un des deux est obligatoire : un oubli de --previous publierait une mise à jour sans ses fichiers.
// Refuse une application qui ne saurait pas se mettre à jour (checkPackage). Publier ensuite, tag = numéro de version :
//   gh release create <version> <out>/* --repo aeloxhardware/apex --prerelease   (voir docs/UPDATES.md)
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readAsarText } = require('./read-asar.cjs');

// Fichiers posés ou gérés hors de l'application : jamais dans le manifeste.
const SKIP = (rel) =>
  /\.(old|part)$/.test(rel) || rel.startsWith('.apex-update/') || rel === 'uninstall.ps1' || rel === 'apex-install.json';

function privateKey() {
  const file = process.env.APEX_UPDATE_KEY || path.join(os.homedir(), '.apex', 'update-private.pem');
  if (!fs.existsSync(file)) throw new Error(`Clé privée introuvable : ${file}. Sans elle, aucune mise à jour ne peut être signée.`);
  return crypto.createPrivateKey(fs.readFileSync(file));
}

/** L'exe embarque-t-il l'empreinte d'app.asar ? Si oui, il change à chaque version et se retélécharge en entier (246 Mo). */
function exeEmbedsAsarHash(source) {
  return fs
    .readdirSync(source)
    .filter((name) => name.endsWith('.exe'))
    .some((name) => fs.readFileSync(path.join(source, name)).includes('app.asar","alg"'));
}

/** Contrôle l'application EMPAQUETÉE et rend sa version ; lève si elle ne pourrait pas recevoir les mises à jour suivantes. */
function checkPackage(source, key) {
  const asar = path.join(source, 'resources', 'app.asar');
  const pkg = JSON.parse(readAsarText(asar, 'package.json') ?? '{}');
  if (!pkg.apexVersion || !pkg.apexUpdate?.repo)
    throw new Error('Application empaquetée sans apexVersion ou sans apexUpdate : elle ne chercherait aucune mise à jour.');
  const pem = readAsarText(asar, 'electron/update-public-key.pem');
  if (!pem) throw new Error('Application empaquetée sans electron/update-public-key.pem : elle refuserait toute mise à jour.');
  const probe = Buffer.from('apex');
  if (!crypto.verify(null, probe, crypto.createPublicKey(pem), crypto.sign(null, probe, key))) {
    throw new Error("La clé publique empaquetée ne correspond pas à la clé privée : l'application refuserait vos mises à jour.");
  }
  if (exeEmbedsAsarHash(source))
    throw new Error(
      "L'exe contient l'empreinte d'app.asar (disableAsarIntegrity absent de package.json) : il serait retéléchargé à chaque mise à jour.",
    );
  return pkg.apexVersion;
}

function listFiles(source, dir = source) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) return listFiles(source, abs);
    const rel = path.relative(source, abs).split(path.sep).join('/');
    return e.isFile() && !SKIP(rel) ? [{ abs, rel }] : [];
  });
}

/** Une entrée du manifeste ; copie le fichier dans `out` s'il est nouveau par rapport à `previous`. */
function makeEntry({ abs, rel }, { version, out, previous, prevBySha }) {
  const bytes = fs.readFileSync(abs);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  const known = prevBySha.get(sha256);
  const isNew = previous !== null && !known;
  if (isNew) fs.writeFileSync(path.join(out, sha256), bytes);
  return { path: rel, sha256, size: bytes.length, src: isNew ? version : (known?.src ?? null) };
}

/** `previous` : manifeste de la release précédente, ou null pour la première. Rend { version, files, published, bytes }. */
function makeManifest({ source, out, previous }) {
  const key = privateKey();
  const version = checkPackage(source, key);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const prevBySha = new Map((previous?.files ?? []).map((f) => [f.sha256, f]));
  const files = listFiles(source)
    .sort((a, b) => (a.rel < b.rel ? -1 : 1))
    .map((file) => makeEntry(file, { version, out, previous, prevBySha }));
  const manifest = Buffer.from(JSON.stringify({ version, generated: new Date().toISOString(), files }));
  fs.writeFileSync(path.join(out, 'update-manifest.json'), manifest);
  fs.writeFileSync(path.join(out, 'update-manifest.sig'), crypto.sign(null, manifest, key).toString('base64'));
  const fresh = new Map(files.filter((f) => f.src === version).map((f) => [f.sha256, f.size]));
  return { version, files: files.length, published: fresh.size, bytes: [...fresh.values()].reduce((n, size) => n + size, 0) };
}

/** Lit `--first` / `--previous` ; lève si aucun des deux n'est donné. */
function previousFromArgs(args) {
  const at = args.indexOf('--previous');
  if (at >= 0) return JSON.parse(fs.readFileSync(args[at + 1], 'utf8'));
  if (args.includes('--first')) return null;
  throw new Error('Préciser --previous <manifeste de la release précédente>, ou --first pour la toute première release.');
}

function main(args) {
  const outAt = args.indexOf('--out');
  const out = path.resolve(outAt >= 0 ? args[outAt + 1] : path.join(__dirname, '../../release/update'));
  if (!args[0] || args[0].startsWith('--'))
    throw new Error('Usage : make-manifest.cjs <dossier win-unpacked> (--first | --previous manifeste) [--out dossier]');
  const done = makeManifest({ source: path.resolve(args[0]), out, previous: previousFromArgs(args) });
  console.log(
    `${done.version} : ${done.files} fichiers au manifeste, ${done.published} à publier (${(done.bytes / 1048576).toFixed(1)} Mo) dans ${out}`,
  );
  if (done.published >= 900) console.warn('Attention : GitHub limite une release à 1000 assets.');
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = { makeManifest, previousFromArgs };
