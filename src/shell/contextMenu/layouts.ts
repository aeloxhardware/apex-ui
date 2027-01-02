import { PRACTICAL_MODELS } from '@/utils/practicalModels';
import { fnOf } from '../fidele/catalogue';
import { plain } from '../fidele/quickSearch';
import { APPEARANCE, MODELS_ITEM, type MenuFamily, type MenuGroup } from './dictionary';

/** Les quatre présentations du dictionnaire (logique pure). Aucune ne nomme une commande : elles ne font que les ranger. */

export type CascadeRow =
  | { kind: 'item'; id: string }
  | { kind: 'rule' }
  | { kind: 'submenu'; name: string; icon: string; groups: MenuGroup[] };

const BLOCK = 10;

/** Groupes dans l'ordre de la liste ; un groupe sans place suit le précédent de sa famille, ou se met à la fin. */
function ordered(families: readonly MenuFamily[]) {
  return families
    .flatMap((family, rank) => {
      let last = (rank + 1) * 1000;
      return family.groups.map((group) => {
        last = group.order ?? last;
        return { group, icon: family.icon, at: last };
      });
    })
    .sort((a, b) => a.at - b.at);
}

/** Cascade : une liste et ses sous-menus, dans l'ordre d'Orca Slicer. */
export function cascadeOf(families: readonly MenuFamily[]): CascadeRow[] {
  const rows: CascadeRow[] = [];
  const submenus = new Map<string, MenuGroup[]>();
  let block: number | null = null;
  for (const { group, icon, at } of ordered(families)) {
    const known = group.submenu ? submenus.get(group.submenu) : undefined;
    if (known) {
      known.push(group);
      continue;
    }
    if (block !== null && Math.floor(at / BLOCK) !== block) rows.push({ kind: 'rule' });
    block = Math.floor(at / BLOCK);
    if (group.submenu) {
      const groups = [group];
      submenus.set(group.submenu, groups);
      rows.push({ kind: 'submenu', name: group.submenu, icon, groups });
    } else {
      rows.push(...group.items.map((id) => ({ kind: 'item' as const, id })));
    }
  }
  return rows;
}

/** Deux volets, Roue : une famille par onglet ou par secteur, « Apparence du menu » en dernier. */
export const tabsOf = (families: readonly MenuFamily[]): readonly MenuFamily[] => [...families, APPEARANCE];

const wordsOf = (text: string) => plain(text.trim()).split(/\s+/).filter(Boolean);

/** Dit si un modèle pratique répond à la recherche : par son titre, ou par le nom de la bibliothèque (« modèles pratiques »). */
export function modelFinder(text: string): (title: string) => boolean {
  const words = wordsOf(text);
  const library = plain(fnOf(MODELS_ITEM).name);
  return (title) => words.every((word) => `${library} ${plain(title)}`.includes(word));
}

/** Recherche : les familles réduites aux commandes trouvées, et à la bibliothèque si l'un de ses modèles répond. */
export function searchOf(families: readonly MenuFamily[], text: string): MenuFamily[] {
  const words = wordsOf(text);
  const model = modelFinder(text);
  const found = (family: MenuFamily, group: MenuGroup) => (id: string) => {
    if (id === MODELS_ITEM) return PRACTICAL_MODELS.some(({ title }) => model(title));
    const fn = fnOf(id);
    const all = plain([family.name, group.title, group.submenu, fn.name, fn.help].join(' '));
    return words.every((word) => all.includes(word));
  };
  const reduced = (family: MenuFamily) =>
    family.groups.map((group) => ({ ...group, items: group.items.filter(found(family, group)) })).filter((group) => group.items.length > 0);
  return families.map((family) => ({ ...family, groups: reduced(family) })).filter((family) => family.groups.length > 0);
}
