import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

type Failure = { root: string; workDir: string; stderr: string; result: object; now?: Date };
const { saveSliceFailure } = createRequire(import.meta.url)('./slice-log.cjs') as {
  saveSliceFailure: (failure: Failure) => string | null;
};

const TRACE = [
  '{"type": "step", "slug": "toolpath2d", "fraction": 0.0}',
  '{"type": "substep", "slug": "tetrahedralization", "sub": "verify", "fraction": 0.5}',
  'Traceback (most recent call last):',
  '  File "step6.py", line 12, in run',
  "AttributeError: 'MultiPolygon' object has no attribute 'exterior'",
].join('\r\n');
const result = { status: 'error', message: 'AttributeError', exit_code: 1 };

let base = '';
let workDir = '';
let root = '';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  base = fs.mkdtempSync(path.join(os.tmpdir(), 'apex-slice-log-'));
  workDir = path.join(base, 'travail');
  root = path.join(base, 'journaux');
  fs.mkdirSync(workDir);
  const mesh = path.join(workDir, 'plateau.stl');
  fs.writeFileSync(mesh, 'solide');
  fs.writeFileSync(path.join(workDir, 'requete.json'), JSON.stringify({ mesh, output_dir: workDir, params: { a: 1 } }));
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(base, { recursive: true, force: true });
});

describe('slice-log : échec de tranchage', () => {
  it('garde la trace complète du moteur, sans les lignes de progression', () => {
    const journal = saveSliceFailure({ root, workDir, stderr: TRACE, result });
    const text = fs.readFileSync(String(journal), 'utf8');
    expect(text).toContain('File "step6.py", line 12, in run');
    expect(text).toContain('"slug": "toolpath2d"');
    expect(text).not.toContain('substep');
    expect(text).toContain('statut error, code 1');
  });

  it('garde une requête rejouable une fois le dossier de travail effacé', () => {
    const folder = path.dirname(String(saveSliceFailure({ root, workDir, stderr: TRACE, result })));
    fs.rmSync(workDir, { recursive: true });
    const request = JSON.parse(fs.readFileSync(path.join(folder, 'requete.json'), 'utf8'));
    expect(request).toEqual({ mesh: path.join(folder, 'plateau.stl'), output_dir: folder, params: { a: 1 } });
    expect(fs.readFileSync(request.mesh, 'utf8')).toBe('solide');
  });

  it('ne garde que les cinq derniers échecs', () => {
    for (let s = 0; s < 7; s += 1) saveSliceFailure({ root, workDir, stderr: TRACE, result, now: new Date(Date.UTC(2026, 0, 1, 0, 0, s)) });
    const kept = fs.readdirSync(root);
    expect(kept).toHaveLength(5);
    expect(kept.sort()[0]).toContain('00-00-02');
  });

  it('rend null sans lever d’erreur quand le journal ne peut pas être écrit', () => {
    fs.writeFileSync(root, 'un fichier à la place du dossier');
    expect(saveSliceFailure({ root, workDir, stderr: TRACE, result })).toBeNull();
  });
});
