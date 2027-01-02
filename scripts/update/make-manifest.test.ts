import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

interface Entry {
  path: string;
  sha256: string;
  src: string | null;
}
interface Manifest {
  version: string;
  files: Entry[];
}
interface MakeManifest {
  makeManifest(o: { source: string; out: string; previous: Manifest | null }): { version: string; published: number };
  previousFromArgs(args: string[]): Manifest | null;
}
const { makeManifest, previousFromArgs } = createRequire(import.meta.url)('./make-manifest.cjs') as MakeManifest;

const keys = crypto.generateKeyPairSync('ed25519');
const publicPem = keys.publicKey.export({ type: 'spki', format: 'pem' }).toString();
let root: string;
let source: string;
let out: string;

/** app.asar minimal : même format que celui d'Electron (tailles, en-tête JSON, contenus). */
function writeAsar(version: string, pem: string | null) {
  const contents = {
    'package.json': JSON.stringify({ apexVersion: version, apexUpdate: { repo: 'o/r' } }),
    'update-public-key.pem': pem ?? '',
  };
  const node = (text: string, offset: number) => ({ size: Buffer.byteLength(text), offset: String(offset) });
  const pkg = contents['package.json'];
  const electron = pem ? { 'update-public-key.pem': node(pem, Buffer.byteLength(pkg)) } : {};
  const json = Buffer.from(JSON.stringify({ files: { 'package.json': node(pkg, 0), electron: { files: electron } } }));
  const head = Buffer.alloc(16);
  [4, json.length + 8, json.length + 4, json.length].forEach((n, i) => head.writeUInt32LE(n, i * 4));
  fs.writeFileSync(
    path.join(source, 'resources', 'app.asar'),
    Buffer.concat([head, json, Buffer.from(pkg + contents['update-public-key.pem'])]),
  );
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'apex-manifest-'));
  source = path.join(root, 'app');
  out = path.join(root, 'out');
  fs.mkdirSync(path.join(source, 'resources'), { recursive: true });
  fs.writeFileSync(path.join(source, 'Apex Slicer.exe'), 'exe');
  fs.writeFileSync(path.join(root, 'key.pem'), keys.privateKey.export({ type: 'pkcs8', format: 'pem' }));
  process.env.APEX_UPDATE_KEY = path.join(root, 'key.pem');
});
afterEach(() => {
  delete process.env.APEX_UPDATE_KEY;
  fs.rmSync(root, { recursive: true, force: true });
});
const manifest = () => JSON.parse(fs.readFileSync(path.join(out, 'update-manifest.json'), 'utf8')) as Manifest;

describe('manifeste de mise à jour', () => {
  it('ne publie que les fichiers changés depuis la release précédente', () => {
    writeAsar('alpha-0.1', publicPem);
    expect(makeManifest({ source, out, previous: null }).published).toBe(0);
    const first = manifest();
    writeAsar('alpha-0.2', publicPem);
    expect(makeManifest({ source, out, previous: first })).toMatchObject({ version: 'alpha-0.2', published: 1 });
    const asar = manifest().files.find((f) => f.path === 'resources/app.asar');
    expect(asar?.src).toBe('alpha-0.2');
    expect(fs.readdirSync(out).sort()).toEqual([asar?.sha256, 'update-manifest.json', 'update-manifest.sig'].sort());
  });

  it('refuse une application qui ne saurait pas se mettre à jour', () => {
    const make = () => makeManifest({ source, out, previous: null });
    writeAsar('alpha-0.1', null);
    expect(make).toThrow(/sans electron\/update-public-key/);
    writeAsar('alpha-0.1', crypto.generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'pem' }).toString());
    expect(make).toThrow(/ne correspond pas/);
    writeAsar('alpha-0.1', publicPem);
    fs.writeFileSync(path.join(source, 'Apex Slicer.exe'), '[{"file":"resources\\\\app.asar","alg":"SHA256","value":"00"}]');
    expect(make).toThrow(/retéléchargé/);
    expect(fs.existsSync(out)).toBe(false);
  });

  it('exige de dire s’il s’agit de la première release', () => {
    expect(() => previousFromArgs(['app'])).toThrow(/--previous/);
    expect(previousFromArgs(['app', '--first'])).toBeNull();
  });
});
