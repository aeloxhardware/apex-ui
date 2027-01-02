import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const { bundledCommand } = createRequire(import.meta.url)('./engine-runner.cjs');

describe('moteur empaqueté Windows', () => {
  const dirs: string[] = [];
  const engineDir = () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'apex-engine-'));
    dirs.push(dir);
    return dir;
  };
  afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

  it('lance le Python embarqué hors du dossier installé', () => {
    const root = engineDir();
    mkdirSync(path.join(root, 'python'));
    writeFileSync(path.join(root, 'python', 'python.exe'), '');
    const command = bundledCommand(path.join(root, 'apex-engine.exe'));
    expect(command.command).toBe(path.join(root, 'python', 'python.exe'));
    expect(command.args.at(-1)).toBe(path.join(root, 'main.py'));
    expect(command.cwd).toBe(tmpdir());
    expect(command.root).toBe(root);
  });

  it('ne s’applique pas sans Python embarqué', () => {
    expect(bundledCommand(path.join(engineDir(), 'apex-engine.exe'))).toBeNull();
    expect(bundledCommand(null)).toBeNull();
  });
});

describe('interruption avant le lancement', () => {
  const { runSlice, cancelSlice } = createRequire(import.meta.url)('./engine-runner.cjs');

  it('retient une demande faite pendant la préparation, sans lancer le moteur', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'apex-engine-'));
    const packagedExe = path.join(dir, 'apex-engine.exe'); // fichier vide : le lancer échouerait
    writeFileSync(packagedExe, '');
    const done = runSlice({ contract: 1, stl: new Uint8Array([1]) }, { packagedExe });
    expect(cancelSlice()).toBe(true);
    await expect(done).resolves.toMatchObject({ result: { status: 'cancelled' } });
    expect(cancelSlice()).toBe(false);
    rmSync(dir, { recursive: true, force: true });
  });
});
