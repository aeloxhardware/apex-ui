import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const { engineDir } = createRequire(import.meta.url)('./engine-dir.cjs');

describe('dossier du moteur en développement', () => {
  let base = '';
  let project = '';
  const addEngine = (...parts: string[]) => {
    const dir = path.join(base, ...parts);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'main.py'), '');
    return dir;
  };
  beforeEach(() => {
    base = mkdtempSync(path.join(tmpdir(), 'apex-engine-dir-'));
    project = path.join(base, 'travail', 'apex-ui');
    mkdirSync(project, { recursive: true });
  });
  afterEach(() => rmSync(base, { recursive: true, force: true }));

  it('trouve le dépôt voisin sous son nom GitHub', () => {
    const dir = addEngine('travail', 'apex-engine');
    expect(engineDir(project, {})).toBe(dir);
  });

  it('trouve encore l’ancien nom, à côté du projet ou de son parent', () => {
    const outer = addEngine('slicer_engine');
    expect(engineDir(project, {})).toBe(outer);
    const inner = addEngine('travail', 'slicer_engine');
    expect(engineDir(project, {})).toBe(inner);
  });

  it('ignore un dossier sans moteur et rend l’emplacement attendu', () => {
    mkdirSync(path.join(base, 'travail', 'slicer_engine'));
    expect(engineDir(project, {})).toBe(path.join(base, 'travail', 'apex-engine'));
  });

  it('donne la priorité à APEX_ENGINE_DIR', () => {
    addEngine('travail', 'apex-engine');
    expect(engineDir(project, { APEX_ENGINE_DIR: 'ailleurs' })).toBe('ailleurs');
  });
});
