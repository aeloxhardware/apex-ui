import { emitApex, type ContextMenuRequest } from '@/events/apexEvents';
import type { Action, Actions } from '../fidele/actions';

/** Commandes qui portent sur le modèle cliqué lui-même, et non sur la sélection : l'unité dans laquelle son fichier est lu. */
export function modelActions(model: ContextMenuRequest['model']): Actions {
  if (!model) return {};
  const read = (unit: 'mm' | 'in'): Action => ({
    run: () => emitApex('apex-set-model-unit', { name: model.name, unit }),
    active: model.unit === unit,
  });
  return { 'mc.pouces': read('in'), 'mc.mm': read('mm') };
}
