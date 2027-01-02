// Lit un fichier `<fabricant>.opc` d'OrcaSlicer (2.5 et suivants) et rend ses profils tels que les écrivaient les `.json`
// des versions précédentes : mêmes clés, mêmes textes, rien d'hérité. Un `.opc` est le cache binaire qu'Orca fabrique à partir
// de ces `.json` (ni compressé ni chiffré). Format suivi : OrcaSlicer v2.5.5, docs/HLSD/preset-cache.md et
// src/libslic3r/PresetCacheFormat.cpp (AGPL-3.0) ; réécrit ici, sans reprise de leur code.
//
//   en-tête (20 octets) : « ZCRO », version, taille du contenu (u64), CRC-32 du contenu
//   contenu             : version, fabricant, version du fabricant, dictionnaire (clés, types, noms d'énumérations),
//                         fiche du fabricant, puis trois listes de profils : traitement, filament, machine
// Petit-boutiste ; textes et listes précédés de leur longueur (u64). Une autre version de format est refusée, jamais devinée.
const fs = require('node:fs');
const zlib = require('node:zlib');

const MAGIC = 0x4f52435a;
const FORMAT_VERSION = 2;
const HEADER_SIZE = 20;
const VECTOR = 0x4000;
const INT_NIL = 0x7fffffff;
const ENUM = 9;

/** Lecture séquentielle ; une longueur qui dépasse la fin du fichier lève (RangeError de Buffer ou contrôle de `count`). */
class Cursor {
  constructor(buffer) {
    this.buffer = buffer;
    this.at = 0;
  }
  move(size) {
    const start = this.at;
    this.at += size;
    return start;
  }
  u8() {
    return this.buffer.readUInt8(this.move(1));
  }
  u16() {
    return this.buffer.readUInt16LE(this.move(2));
  }
  u32() {
    return this.buffer.readUInt32LE(this.move(4));
  }
  i32() {
    return this.buffer.readInt32LE(this.move(4));
  }
  f64() {
    return this.buffer.readDoubleLE(this.move(8));
  }
  count() {
    const n = Number(this.buffer.readBigUInt64LE(this.move(8)));
    if (n > this.buffer.length - this.at) throw new Error('.opc : longueur incohérente, fichier abîmé.');
    return n;
  }
  text() {
    const size = this.count();
    return this.buffer.toString('utf8', this.at, this.move(size) + size);
  }
  list(read) {
    return Array.from({ length: this.count() }, read);
  }
  texts() {
    return this.list(() => this.text());
  }
}

/** Nombre en texte, sans les bavures du binaire (0.30000000000000004 → 0.3) ni « -0 » ; « nil » pour une valeur absente. */
function numberText(value) {
  if (Number.isNaN(value)) return 'nil';
  return String(Number(value.toPrecision(12)) + 0);
}

function floatOrPercent(c) {
  const value = numberText(c.f64());
  const percent = c.u8() !== 0;
  return percent && value !== 'nil' ? `${value}%` : value;
}

function percentText(c) {
  const value = numberText(c.f64());
  return value === 'nil' ? value : `${value}%`;
}

function intText(c) {
  const value = c.i32();
  return value === INT_NIL ? 'nil' : String(value);
}

/** Booléen : 0 ou 1 ; toute autre valeur est le « nil » des listes facultatives. */
function boolText(c) {
  const value = c.u8();
  return value > 1 ? 'nil' : String(value);
}

const pointText = (size, separator) => (c) => Array.from({ length: size }, () => numberText(c.f64())).join(separator);

// Types d'options d'Orca (ConfigOptionType, Config.hpp) ; une liste porte en plus le bit VECTOR.
const READERS = {
  1: (c) => numberText(c.f64()),
  2: intText,
  3: (c) => c.text(),
  4: percentText,
  5: floatOrPercent,
  6: pointText(2, ','),
  7: pointText(3, ','),
  8: boolText,
};
// Éléments de liste écrits autrement que la valeur seule : points « 10x20 », groupes de points ou d'entiers par extrudeur.
const LIST_READERS = {
  ...READERS,
  6: pointText(2, 'x'),
  10: (c) => c.list(() => pointText(2, 'x')(c)).join(','),
  11: (c) => c.list(() => intText(c)).join(','),
};

/** Une énumération est écrite par son NOM (indice du dictionnaire) ; l'indice 0 annonce un entier sans nom. */
function enumTexts(c, names) {
  return Array.from({ length: c.u32() }, () => {
    const index = c.u16();
    if (index === 0) return intText(c);
    if (index >= names.length) throw new Error(".opc : valeur d'énumération inconnue.");
    return names[index];
  });
}

function optionValue(c, type, names) {
  const isList = (type & VECTOR) !== 0;
  const scalar = type & ~VECTOR;
  if (scalar === ENUM) {
    const values = enumTexts(c, names);
    return isList ? values : values[0];
  }
  const read = (isList ? LIST_READERS : READERS)[scalar];
  if (!read) throw new Error(`.opc : type d'option inconnu (${type}).`);
  return isList ? c.list(() => read(c)) : read(c);
}

function readDictionary(c) {
  const keys = c.texts();
  const types = c.list(() => c.u16());
  const enumNames = c.texts();
  if (keys.length !== types.length) throw new Error('.opc : dictionnaire incohérent.');
  return { keys, types, enumNames };
}

function readConfig(c, { keys, types, enumNames }) {
  const config = {};
  for (let left = c.u32(); left > 0; left--) {
    const index = c.u16();
    if (index >= keys.length) throw new Error('.opc : option hors du dictionnaire.');
    config[keys[index]] = optionValue(c, types[index], enumNames);
  }
  return config;
}

/** Un profil, champs vides omis comme dans les `.json`. `__path` : chemin d'origine sous le dossier du fabricant. */
function readPreset(c, type, dictionary) {
  const name = c.text();
  const path = c.text();
  const config = readConfig(c, dictionary);
  const meta = {
    inherits: c.text(),
    include: c.texts(),
    description: c.text(),
    instantiation: c.text(),
    setting_id: c.text(),
    filament_id: c.text(),
    renamed_from: c.texts().join(';'),
  };
  const stated = Object.fromEntries(Object.entries(meta).filter(([, value]) => value.length > 0));
  return { type, name, ...stated, ...config, __path: path };
}

/** Saute la fiche du fabricant (modèles, plateaux…), dont l'import n'a pas besoin, pour atteindre les profils. */
function skipVendors(c) {
  const skipModel = () => {
    for (let i = 0; i < 3; i++) c.text(); // identifiant, nom, identifiant interne
    c.u8(); // technologie
    c.text(); // famille
    for (let i = 0; i < 3; i++) c.texts(); // variantes, matériaux par défaut, plateaux exclus
    for (let i = 0; i < 9; i++) c.text(); // plateau, textures, tête
  };
  c.list(() => {
    for (let i = 0; i < 6; i++) c.text(); // clé, nom, identifiant, version, deux adresses
    c.list(skipModel);
    c.texts(); // filaments par défaut
    c.texts(); // résines par défaut
  });
}

function checkHeader(buffer) {
  if (buffer.length < HEADER_SIZE || buffer.readUInt32LE(0) !== MAGIC) throw new Error("Ce fichier n'est pas un .opc d'OrcaSlicer.");
  const version = buffer.readUInt32LE(4);
  if (version !== FORMAT_VERSION)
    throw new Error(`.opc au format ${version} : seul le format ${FORMAT_VERSION} est connu, lecteur à mettre à jour.`);
  const body = buffer.subarray(HEADER_SIZE);
  if (Number(buffer.readBigUInt64LE(8)) !== body.length || zlib.crc32(body) !== buffer.readUInt32LE(16))
    throw new Error('.opc incomplet ou abîmé (taille ou CRC).');
  return body;
}

/** Rend { vendor, version, process, filament, machine } ; lève au moindre octet incompris. */
function parseOpc(buffer) {
  const c = new Cursor(checkHeader(buffer));
  c.u32(); // version, déjà contrôlée dans l'en-tête
  const vendor = c.text();
  const version = c.text();
  const dictionary = readDictionary(c);
  skipVendors(c);
  const presets = (type) => Array.from({ length: c.u32() }, () => readPreset(c, type, dictionary));
  const result = { vendor, version, process: presets('process'), filament: presets('filament'), machine: presets('machine') };
  c.count(); // erreurs relevées par Orca à la fabrication
  if (c.at !== c.buffer.length) throw new Error('.opc : données en trop à la fin, format mal compris.');
  return result;
}

const readOpc = (file) => parseOpc(fs.readFileSync(file));

module.exports = { parseOpc, readOpc };
