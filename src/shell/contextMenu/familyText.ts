import { fnOf } from '../fidele/catalogue';
import { APPEARANCE, type MenuFamily, type MenuGroup } from './dictionary';

const SHOWN = 5;

/** Texte d'aide d'une famille ou d'un sous-menu : ses premières commandes, ou l'aide de la seule qu'il contient. Il suit le dictionnaire, sans texte à tenir à jour. */
export function summaryOf(groups: readonly MenuGroup[]): string {
  const ids = groups.flatMap((group) => group.items);
  if (ids.length === 1) return fnOf(ids[0] ?? '').help;
  const names = ids.map((id) => fnOf(id).name.replace(/…$/, ''));
  return names.slice(0, SHOWN).join(', ') + (names.length > SHOWN ? '…' : '.');
}

/** Textes à valider par l'utilisateur. */
export const APPEARANCE_TIP = 'Choisit la forme du menu du clic droit, et si les modèles pratiques portent leur titre.';
export const familyTip = (family: MenuFamily) => (family.id === APPEARANCE.id ? APPEARANCE_TIP : summaryOf(family.groups));
