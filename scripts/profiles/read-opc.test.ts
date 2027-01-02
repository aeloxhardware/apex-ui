import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

type Preset = Record<string, unknown>;
interface Opc {
  vendor: string;
  version: string;
  process: Preset[];
  filament: Preset[];
  machine: Preset[];
}
const require = createRequire(import.meta.url);
const { parseOpc } = require('./read-opc.cjs') as { parseOpc(b: Buffer): Opc };

const LIST = 0x4000;
const num = (size: number, write: (b: Buffer) => void) => {
  const b = Buffer.alloc(size);
  write(b);
  return b;
};
const u8 = (v: number) => Buffer.from([v]);
const u16 = (v: number) => num(2, (b) => b.writeUInt16LE(v));
const u32 = (v: number) => num(4, (b) => b.writeUInt32LE(v));
const u64 = (v: number) => num(8, (b) => b.writeBigUInt64LE(BigInt(v)));
const f64 = (v: number) => num(8, (b) => b.writeDoubleLE(v));
const text = (s: string) => Buffer.concat([u64(Buffer.byteLength(s)), Buffer.from(s)]);
const list = (items: Buffer[]) => Buffer.concat([u64(items.length), ...items]);

/** Une option de chaque type : clé, type Orca, octets, texte attendu dans le profil. */
const OPTIONS: [string, number, Buffer, unknown][] = [
  ['layer_height', 1, f64(0.1 + 0.2), '0.3'],
  ['nozzle_diameter', 1 | LIST, list([f64(0.4), f64(NaN)]), ['0.4', 'nil']],
  ['fan_speed', 2 | LIST, list([u32(35), u32(0x7fffffff)]), ['35', 'nil']],
  ['start_gcode', 3, text('G28 ; départ\nG1 Z5'), 'G28 ; départ\nG1 Z5'],
  ['retract_before_wipe', 4 | LIST, list([f64(70)]), ['70%']],
  ['line_width', 5, Buffer.concat([f64(105), u8(1)]), '105%'],
  ['object_pos', 6, Buffer.concat([f64(0.5), f64(0.5)]), '0.5,0.5'],
  ['printable_area', 6 | LIST, list([Buffer.concat([f64(0), f64(0)]), Buffer.concat([f64(144.4482), f64(-0)])]), ['0x0', '144.4482x0']],
  ['extruder_area', 10 | LIST, list([list([Buffer.concat([f64(0), f64(0)]), Buffer.concat([f64(325), f64(320)])])]), ['0x0,325x320']],
  ['wipe', 8 | LIST, list([u8(1), u8(0)]), ['1', '0']],
  ['gcode_flavor', 9, Buffer.concat([u32(1), u16(1)]), 'klipper'],
  ['z_hop_types', 9 | LIST, Buffer.concat([u32(2), u16(1), u16(0), u32(0x7fffffff)]), ['klipper', 'nil']],
];

function opc(options = OPTIONS, formatVersion = 2) {
  const config = Buffer.concat([u32(options.length), ...options.flatMap(([, , bytes], i) => [u16(i), bytes])]);
  const preset = Buffer.concat([
    text('Base 0.4'),
    text('machine/Base 0.4.json'),
    config,
    text('fdm'),
    list([text('gcode')]),
    text(''),
    text('true'),
    text('S1'),
    text(''),
    list([]),
  ]);
  const model = Buffer.concat([
    text('M'),
    text('M'),
    text('M'),
    u8(0),
    text('M'),
    list([text('0.4')]),
    list([]),
    list([]),
    ...Array.from({ length: 9 }, () => text('')),
  ]);
  const vendor = Buffer.concat([...['Acme', 'Acme', 'Acme', '2.4.6', '', ''].map(text), list([model]), list([text('PLA')]), list([])]);
  const body = Buffer.concat([
    u32(formatVersion),
    text('Acme'),
    text('2.4.0.6'),
    list(options.map(([key]) => text(key))),
    list(options.map(([, type]) => u16(type))),
    list([text(''), text('klipper')]),
    list([vendor]),
    u32(0),
    u32(0),
    u32(1),
    preset,
    u64(0),
  ]);
  return Buffer.concat([u32(0x4f52435a), u32(formatVersion), u64(body.length), u32(zlib.crc32(body)), body]);
}

describe('lecture des .opc d’OrcaSlicer', () => {
  it('rend chaque type de valeur comme les .json d’Orca', () => {
    const { vendor, version, machine } = parseOpc(opc());
    expect([vendor, version]).toEqual(['Acme', '2.4.0.6']);
    expect(machine).toEqual([
      {
        type: 'machine',
        name: 'Base 0.4',
        inherits: 'fdm',
        include: ['gcode'],
        instantiation: 'true',
        setting_id: 'S1',
        __path: 'machine/Base 0.4.json',
        ...Object.fromEntries(OPTIONS.map(([key, , , expected]) => [key, expected])),
      },
    ]);
  });

  it('refuse un fichier abîmé, étranger, ou d’un format plus récent', () => {
    const damaged = opc();
    damaged[damaged.length - 20] ^= 1;
    expect(() => parseOpc(damaged)).toThrow(/abîmé/);
    expect(() => parseOpc(Buffer.from('{"name": "un profil json ordinaire"}'))).toThrow(/pas un \.opc/);
    expect(() => parseOpc(opc(OPTIONS, 3))).toThrow(/format 3/);
    expect(() => parseOpc(opc([['inconnu', 42, u8(0), null]]))).toThrow(/type d'option inconnu/);
  });
});

describe('index des profils d’Orca', () => {
  let root: string;
  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'apex-orca-'));
    vi.stubEnv('ORCA_PROFILES', root);
    delete require.cache[require.resolve('./orca-index.cjs')];
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    fs.rmSync(root, { recursive: true, force: true });
  });
  interface Index {
    load(): Record<string, Record<string, Preset>>;
    flatten(profiles: Record<string, Preset>, name: string): Preset;
    scopeOf(byVendor: Record<string, Record<string, Preset>>, vendor: string): Record<string, Preset>;
  }

  it('lit un fabricant en .opc comme un fabricant en .json', () => {
    fs.writeFileSync(path.join(root, 'Acme.opc'), opc());
    // Orca livre aussi, à côté de BBL.opc, un .json technique sans nom : il ne doit pas masquer le .opc
    fs.mkdirSync(path.join(root, 'Acme', 'machine'), { recursive: true });
    fs.writeFileSync(path.join(root, 'Acme', 'machine', 'id_map.json'), '{"a": "b"}');
    fs.mkdirSync(path.join(root, 'Autre', 'machine'), { recursive: true });
    fs.writeFileSync(path.join(root, 'Autre', 'machine', 'B.json'), JSON.stringify({ name: 'B' }));
    const all = (require('./orca-index.cjs') as Index).load();
    expect(all.Acme['Base 0.4']).toMatchObject({ __file: 'Acme/machine/Base 0.4.json', gcode_flavor: 'klipper' });
    expect(all.Autre.B).toEqual({ name: 'B', __file: 'Autre/machine/B.json' });
  });

  it('hérite des modèles de base du même fabricant, puis de la bibliothèque commune, jamais d’un autre', () => {
    const { flatten, scopeOf } = require('./orca-index.cjs') as Index;
    const byVendor = {
      OrcaFilamentLibrary: { commun: { name: 'commun', debit: '5' }, fdm_filament_abs: { name: 'fdm_filament_abs', debit: '6' } },
      Anker: {
        fdm_filament_abs: { name: 'fdm_filament_abs', debit: '12' },
        ABS: { name: 'ABS', inherits: 'fdm_filament_abs' },
        PLA: { name: 'PLA', inherits: 'commun' },
      },
      WonderMaker: { fdm_filament_abs: { name: 'fdm_filament_abs', debit: '28.6' } },
    };
    const anker = scopeOf(byVendor, 'Anker');
    expect([flatten(anker, 'ABS').debit, flatten(anker, 'PLA').debit]).toEqual(['12', '5']);
  });

  it('pose un profil inclus entre le parent et les valeurs propres', () => {
    const { flatten } = require('./orca-index.cjs') as Index;
    const profiles = {
      parent: { name: 'parent', a: '1', b: '1', c: '1' },
      inclus: { name: 'inclus', setting_id: 'X', b: '2', c: '2' },
      enfant: { name: 'enfant', inherits: 'parent', include: ['inclus'], c: '3' },
    };
    expect(flatten(profiles, 'enfant')).toEqual({ name: 'enfant', inherits: 'parent', include: ['inclus'], a: '1', b: '2', c: '3' });
  });
});
