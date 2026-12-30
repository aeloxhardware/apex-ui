/**
 * Exécute un ordre reconnu par le service de l'Assistant et rend la phrase à dire. L'action passe par le bus d'événements
 * (les mêmes chemins que les boutons) ; celui qui peut l'exécuter répond aussitôt. Sans réponse, rien n'a été fait et
 * l'Assistant le dit.
 */
import { emitApex } from '@/events/apexEvents';
import type { SliceStep } from './assistantSlice';

export const ACTION_UNAVAILABLE = 'Je ne peux pas faire cela depuis cet écran. Ouvrez la Préparation.';

/** Phrase à dire ; `confirm` : c'est une question, la découpe attend un « oui ». */
export interface ActionOutcome {
  message: string;
  confirm?: boolean;
}

/** Ouvre le sélecteur de modèles : par le main d'Electron, sinon seulement juste après un geste de l'utilisateur. */
async function openImport(): Promise<string> {
  if (document.documentElement.dataset.apexSceneHidden === '1') emitApex('apex-assistant-space', { space: 'preparation', reply: () => {} });
  const open = window.apexDesktop?.assistant?.openModelPicker;
  if (open) await open();
  else if (navigator.userActivation?.isActive) emitApex('apex-pick-models');
  else return 'Le navigateur m’interdit d’ouvrir cette boîte. Cliquez sur le bouton d’import.';
  return 'J’ouvre la boîte d’import.';
}

const SLICE_STEPS: Partial<Record<string, SliceStep>> = { slice: 'ask', slice_confirm: 'confirm', slice_cancel: 'cancel' };

export function runAssistantAction(tool: string, args: Record<string, unknown>): Promise<ActionOutcome> {
  return new Promise((resolve) => {
    const reply = (message: string, confirm?: boolean) => resolve(confirm ? { message, confirm } : { message });
    const step = SLICE_STEPS[tool];
    if (tool === 'import') {
      openImport().then(reply, () => reply('Je n’ai pas réussi à ouvrir la boîte d’import.'));
      return;
    }
    if (step) emitApex('apex-assistant-slice', { step, reply });
    else if (tool === 'space') emitApex('apex-assistant-space', { space: String(args.space ?? ''), reply });
    else emitApex('apex-assistant-viewport', { tool, args, reply });
    reply(ACTION_UNAVAILABLE); // les écouteurs répondent pendant `emit` : sans effet s'ils l'ont fait
  });
}
