// Index des profils d'Orca Slicer (resources/profiles), héritage résolu. Lit les deux formes qu'Orca livre : dossiers de
// `.json` (jusqu'à 2.4, et dépôt public) et `<fabricant>.opc` (application installée depuis 2.5, cf. read-opc.cjs).
const fs = require('node:fs');
const path = require('node:path');
const { readOpc } = require('./read-opc.cjs');

const ORCA = process.env.ORCA_PROFILES || 'G:/Programmes/OrcaSlicer/resources/profiles';
const BOM = String.fromCharCode(0xfeff);

/** Profils `.json` d'un dossier et de ses sous-dossiers (ex. Elegoo/machine/EN4SERIES) ; `rel` : chemin sous le fabricant. */
function readJsonFolder(dir, rel) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) return readJsonFolder(abs, `${rel}/${e.name}`);
    if (!e.name.endsWith('.json')) return [];
    try {
      const text = fs.readFileSync(abs, 'utf8');
      return [{ ...JSON.parse(text.startsWith(BOM) ? text.slice(1) : text), __path: `${rel}/${e.name}` }];
    } catch {
      return []; // profil illisible : ignoré
    }
  });
}

const byPath = (a, b) => (a.__path.toLowerCase() < b.__path.toLowerCase() ? -1 : 1);

/**
 * Les profils `kind` d'un fabricant : ses `.json` s'il y en a, sinon son `.opc`, dans le même ordre (celui des fichiers, dont
 * dépend la variante retenue par filaments.cjs). Orca laisse des `.json` techniques, sans nom, à côté d'un `.opc` : ignorés.
 */
function readVendor(vendor, kind) {
  const dir = path.join(ORCA, vendor, kind);
  const fromJson = (fs.existsSync(dir) ? readJsonFolder(dir, kind) : []).filter((p) => p.name);
  const opc = path.join(ORCA, `${vendor}.opc`);
  return fromJson.length === 0 && fs.existsSync(opc) ? readOpc(opc)[kind].sort(byPath) : fromJson;
}

/** { fabricant: { nom du profil: profil + `__file` } } ; `kind` : machine (défaut), filament ou process. */
function load(kind = 'machine') {
  const entries = fs.readdirSync(ORCA, { withFileTypes: true });
  const vendors = new Set(entries.flatMap((e) => (e.isDirectory() ? [e.name] : e.name.endsWith('.opc') ? [e.name.slice(0, -4)] : [])));
  const byVendor = {};
  for (const vendor of vendors) {
    const named = readVendor(vendor, kind);
    if (named.length > 0)
      byVendor[vendor] = Object.fromEntries(named.map(({ __path, ...p }) => [p.name, { ...p, __file: `${vendor}/${__path}` }]));
  }
  return byVendor;
}

// Ce qui identifie un profil : jamais transmis par un profil inclus.
const IDENTITY = new Set([
  'name',
  'type',
  'inherits',
  'include',
  'instantiation',
  'setting_id',
  'filament_id',
  'description',
  'renamed_from',
  '__file',
]);
const settingsOf = (profile) => Object.fromEntries(Object.entries(profile).filter(([key]) => !IDENTITY.has(key)));

/** Profil aplati : le parent, puis les profils inclus dans l'ordre, puis ses propres valeurs (même ordre qu'Orca). */
function flatten(profiles, name, seen = new Set()) {
  const p = profiles[name];
  if (!p || seen.has(name)) return {};
  const visited = new Set(seen).add(name);
  const parent = p.inherits ? flatten(profiles, p.inherits, visited) : {};
  const included = [p.include ?? []].flat().map((base) => settingsOf(flatten(profiles, base, visited)));
  return Object.assign({}, parent, ...included, p);
}

const SHARED_FILAMENTS = 'OrcaFilamentLibrary';

/**
 * Profils visibles d'un fabricant : les siens, puis la bibliothèque commune d'Orca. Les modèles de base portent le même nom
 * chez plusieurs fabricants (`fdm_filament_abs`…) : les réunir tous ferait hériter l'un des valeurs d'un autre.
 */
const scopeOf = (byVendor, vendor) => ({ ...byVendor[SHARED_FILAMENTS], ...byVendor[vendor] });

module.exports = { ORCA, load, flatten, scopeOf };
