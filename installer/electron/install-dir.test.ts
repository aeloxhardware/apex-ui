import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

interface InstallDir {
  defaultInstallDir(env: Record<string, string>): string;
  withDefaultDir(args: string[], env: Record<string, string>): string[];
  readDefaultDir(args: string[], env: Record<string, string>): string;
  isProtectedDir(dest: string, env: Record<string, string>): boolean;
}
const dir = createRequire(import.meta.url)('./install-dir.cjs') as InstallDir;

const user = { LOCALAPPDATA: 'C:\\Users\\Zoé Martin\\AppData\\Local' };
const admin = {
  LOCALAPPDATA: 'C:\\Users\\Admin\\AppData\\Local',
  ProgramFiles: 'C:\\Program Files',
  'ProgramFiles(x86)': 'C:\\Program Files (x86)',
  ProgramData: 'C:\\ProgramData',
};

describe("dossier d'installation", () => {
  it('garde le dossier de l’utilisateur quand l’installateur s’élève sous un autre compte', () => {
    const args = dir.withDefaultDir(['--apex-confirmed'], user);
    expect(args.join(' ').split(' ')).toHaveLength(2); // aucun espace : Start-Process ne coupe rien
    expect(dir.readDefaultDir(args, admin)).toBe('C:\\Users\\Zoé Martin\\AppData\\Local\\Programs\\Apex Studio');
    expect(dir.withDefaultDir(args, user)).toHaveLength(2); // pas de doublon
  });

  it('se calcule sur place si l’installateur est lancé directement en administrateur', () => {
    expect(dir.readDefaultDir([], admin)).toBe('C:\\Users\\Admin\\AppData\\Local\\Programs\\Apex Studio');
  });

  it('refuse les dossiers où Apex ne pourrait pas se mettre à jour, et jamais son propre défaut', () => {
    for (const bad of ['C:\\Program Files\\Apex Slicer', 'c:\\program files (x86)\\Apex', 'C:\\ProgramData\\Apex', 'C:\\Program Files']) {
      expect(dir.isProtectedDir(bad, admin), bad).toBe(true);
    }
    for (const ok of [dir.defaultInstallDir(user), 'D:\\Apex', 'C:\\Program Files Apex']) {
      expect(dir.isProtectedDir(ok, admin), ok).toBe(false);
    }
  });
});
