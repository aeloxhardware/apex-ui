import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

type Input = { key: string; control?: boolean; meta?: boolean; shift?: boolean; alt?: boolean };
const { isBrowserShortcut } = createRequire(import.meta.url)('../../electron/browser-shortcuts.cjs') as {
  isBrowserShortcut: (input: Input) => boolean;
};

describe("raccourcis du navigateur bloqués dans l'application livrée", () => {
  it("laisse passer Ctrl+S et Ctrl+Maj+S jusqu'à l'interface (enregistrement du projet)", () => {
    expect(isBrowserShortcut({ key: 's', control: true })).toBe(false);
    expect(isBrowserShortcut({ key: 'S', control: true, shift: true })).toBe(false);
    expect(isBrowserShortcut({ key: 's', meta: true })).toBe(false);
  });

  it('bloque toujours le rechargement, les outils de développement et la navigation', () => {
    expect(isBrowserShortcut({ key: 'r', control: true })).toBe(true);
    expect(isBrowserShortcut({ key: 'I', control: true, shift: true })).toBe(true);
    expect(isBrowserShortcut({ key: 'F5' })).toBe(true);
    expect(isBrowserShortcut({ key: 'ArrowLeft', alt: true })).toBe(true);
  });
});
