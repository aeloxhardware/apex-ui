import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import path from 'node:path';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- module CommonJS d'Electron, sans types
const a: any = createRequire(import.meta.url)('./assistant-process.cjs');

describe('assistant-process : parseListening', () => {
  it('lit le port annoncé par le service', () => {
    expect(a.parseListening('LISTENING ws://127.0.0.1:8765')).toBe(8765);
    expect(a.parseListening('LISTENING ws://127.0.0.1:41234\r\n')).toBe(41234);
  });

  it('ignore toute autre ligne, et toute adresse qui n’est pas la boucle locale', () => {
    expect(a.parseListening('Chargement…')).toBeNull();
    expect(a.parseListening('LISTENING ws://0.0.0.0:8765')).toBeNull();
    expect(a.parseListening('LISTENING ws://127.0.0.1:')).toBeNull();
    expect(a.parseListening('')).toBeNull();
  });
});

describe('assistant-process : emplacement du service', () => {
  const root = path.join('C:', 'apex', 'apex-ui');
  const has =
    (...present: string[]) =>
    (p: string) =>
      present.includes(p);

  it('préfère APEX_ASSISTANT_DIR, puis resources/assistant, puis le dépôt voisin (développement)', () => {
    const env = { APEX_ASSISTANT_DIR: path.join('D:', 'svc') };
    const everywhere = () => true;
    expect(a.resolveAssistantDir({ env, resourcesPath: 'R', appRoot: root, exists: everywhere })).toBe(path.join('D:', 'svc'));
    expect(a.resolveAssistantDir({ env: {}, resourcesPath: 'R', appRoot: root, exists: everywhere })).toBe(path.join('R', 'assistant'));
    expect(a.resolveAssistantDir({ env: {}, resourcesPath: undefined, appRoot: root, exists: everywhere })).toBe(
      path.join(root, '..', 'research', 'assistant'),
    );
  });

  it('retombe sur le suivant quand le service n’est pas dans le dossier, et rend null si nulle part', () => {
    const dev = path.join(root, '..', 'research', 'assistant');
    const exists = has(path.join(dev, 'assistant_service.py'));
    expect(a.resolveAssistantDir({ env: { APEX_ASSISTANT_DIR: 'X' }, resourcesPath: 'R', appRoot: root, exists })).toBe(dev);
    expect(a.resolveAssistantDir({ env: {}, resourcesPath: 'R', appRoot: root, exists: () => false })).toBeNull();
  });

  it('trouve le Python de l’environnement virtuel, ou celui qu’on impose', () => {
    const win = path.join('S', '.venv', 'Scripts', 'python.exe');
    const nix = path.join('S', '.venv', 'bin', 'python');
    expect(a.resolvePython('S', {}, 'win32', has(win))).toBe(win);
    expect(a.resolvePython('S', {}, 'linux', has(nix))).toBe(nix);
    expect(a.resolvePython('S', {}, 'win32', () => false)).toBeNull();
    expect(a.resolvePython('S', { APEX_ASSISTANT_PYTHON: 'py' }, 'win32', () => false)).toBe('py');
  });
});
