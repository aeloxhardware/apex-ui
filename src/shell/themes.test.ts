import { describe, expect, it, vi } from 'vitest';
import type { ThemeModule } from './shellTypes';

vi.mock('./fidele/theme', () => ({ Shell: () => null }));
const { BUILTIN_THEME, loadTheme } = await import('./themes');

const Shell: ThemeModule['Shell'] = () => null;

describe('loadTheme', () => {
  it("ne charge aucun fichier de thème quand l'interface par défaut est choisie", async () => {
    const precedente = vi.fn();
    expect(await loadTheme('fidele', { precedente, printbed: precedente })).toBe(BUILTIN_THEME);
    expect(precedente).not.toHaveBeenCalled();
  });

  it('rend le thème choisi quand son contrat est le bon', async () => {
    const theme = await loadTheme('printbed', { precedente: vi.fn(), printbed: async () => ({ contract: 1, Shell }) });
    expect(theme).toEqual({ id: 'printbed', Shell, failed: false });
  });

  it.each([
    ["d'un autre contrat", async () => ({ contract: 99, Shell })],
    ['absent ou illisible', () => Promise.reject(new Error('404'))],
  ])("rend l'interface par défaut pour un thème %s", async (_, printbed) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const theme = await loadTheme('printbed', { precedente: vi.fn(), printbed });
    expect(theme).toEqual({ ...BUILTIN_THEME, failed: true });
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});
