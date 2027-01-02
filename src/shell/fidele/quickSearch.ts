import type { Actions } from './actions';
import { FUNCTIONS, settingOf, SETTINGS_PAGES } from './catalogue';

/** Accès rapide : commandes et réglages retrouvés par leur nom (logique pure). */
export type QuickEntry =
  | { kind: 'command'; id: string; name: string; detail: string }
  | { kind: 'setting'; id: string; name: string; detail: string; page: number };

export type QuickScope = 'all' | 'settings';

const MAX_RESULTS = 40;

/** Sans accents, casse ni apostrophe typographique : « epaisseur » trouve « Épaisseur ». */
export const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").toLowerCase();

const SETTINGS: QuickEntry[] = SETTINGS_PAGES.flatMap((page, index) =>
  page.groups.flatMap((group) =>
    group.settings.map((id) => ({
      kind: 'setting' as const,
      id,
      name: settingOf(id)?.name ?? id,
      detail: `${page.title} › ${group.title}`,
      page: index,
    })),
  ),
);

/** Commandes qui agissent maintenant ; une même commande placée à deux endroits n'est proposée qu'une fois. */
function commands(actions: Actions): QuickEntry[] {
  const names = new Set<string>();
  return Object.entries(FUNCTIONS).flatMap(([id, fn]) => {
    const action = actions[id];
    const name = action?.label ?? fn.name;
    if (!action?.run || action.off || names.has(name)) return [];
    names.add(name);
    return [{ kind: 'command' as const, id, name, detail: fn.help }];
  });
}

/** 0 : le nom commence par la recherche ; 1 : un de ses mots ; 2 : ailleurs dans le nom ; 3 : dans le détail ; -1 : absent. */
function rank(entry: QuickEntry, words: string[], query: string): number {
  const name = plain(entry.name);
  if (name.startsWith(query)) return 0;
  if (words.every((word) => name.split(/[\s'(-]+/).some((part) => part.startsWith(word)))) return 1;
  if (words.every((word) => name.includes(word))) return 2;
  const all = `${name} ${plain(entry.detail)}`;
  return words.every((word) => all.includes(word)) ? 3 : -1;
}

export function quickSearch(text: string, actions: Actions, scope: QuickScope): QuickEntry[] {
  const query = plain(text.trim());
  const entries = scope === 'settings' ? SETTINGS : [...commands(actions), ...SETTINGS];
  if (query === '') return entries.slice(0, MAX_RESULTS);
  const words = query.split(/\s+/);
  return entries
    .map((entry) => ({ entry, at: rank(entry, words, query) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_RESULTS)
    .map(({ entry }) => entry);
}
