import { DEFAULT_UI_THEME, type UiThemeId } from '@/utils/uiThemePrefs';
import * as fidele from './fidele/theme';
import { SHELL_CONTRACT, type ThemeModule } from './shellTypes';

/**
 * Chargement des thèmes (ADR 0009). Le thème par défaut est dans l'application ; les autres sont des fichiers à part,
 * lus seulement quand on les choisit. Un thème absent, illisible ou d'un autre contrat ne bloque jamais l'interface :
 * le thème par défaut est rendu à sa place.
 */
export type ThemeLoaders = Record<Exclude<UiThemeId, typeof DEFAULT_UI_THEME>, () => Promise<ThemeModule>>;

const LOADERS: ThemeLoaders = {
  precedente: () => import('./precedente/theme'),
  printbed: () => import('./printbed/theme'),
};

export interface LoadedTheme {
  id: UiThemeId;
  Shell: ThemeModule['Shell'];
  failed: boolean;
}

export const BUILTIN_THEME: LoadedTheme = { id: DEFAULT_UI_THEME, Shell: fidele.Shell, failed: false };

export async function loadTheme(id: UiThemeId, loaders: ThemeLoaders = LOADERS): Promise<LoadedTheme> {
  if (id === DEFAULT_UI_THEME) return BUILTIN_THEME;
  try {
    const theme = await loaders[id]();
    if (theme.contract !== SHELL_CONTRACT) throw new Error(`contrat ${theme.contract}, attendu ${SHELL_CONTRACT}`);
    return { id, Shell: theme.Shell, failed: false };
  } catch (error) {
    console.error(`Thème « ${id} » indisponible :`, error);
    return { ...BUILTIN_THEME, failed: true };
  }
}
