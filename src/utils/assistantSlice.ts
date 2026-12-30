/**
 * Découpe demandée à l'Assistant : même chemin que le bouton. Au-dessus du seuil de sécurité, la fenêtre
 * d'avertissement s'ouvre, l'Assistant pose la question et la phrase suivante (« oui » / « non ») y répond.
 */
export type SliceStep = 'ask' | 'confirm' | 'cancel';

/** `confirm` : la phrase est une question, le service attend un « oui » ou un « non ». */
export type AssistantReply = (said: string, confirm?: boolean) => void;

export interface SliceFlow {
  modelCount: () => number;
  /** Lance la découpe ; rend `true` si la fenêtre d'avertissement s'est ouverte à la place. */
  slice: () => boolean;
  /** La fenêtre d'avertissement est encore ouverte. */
  isAsking: boolean;
  confirm: () => void;
  cancel: () => void;
}

export function sliceWarning(count: number): string {
  const subject = count > 1 ? 'des modèles volumineux' : 'un modèle volumineux';
  return `Le plateau contient ${subject} et le tranchage peut être lent, êtes-vous sûr de vouloir continuer?`;
}

function ask(flow: SliceFlow, reply: AssistantReply): void {
  const count = flow.modelCount();
  if (count === 0) return reply('Il n’y a aucun modèle sur le plateau.');
  if (flow.slice()) return reply(sliceWarning(count), true);
  reply('Je lance la découpe du plateau.');
}

export function answerSliceOrder(step: SliceStep, flow: SliceFlow, reply: AssistantReply): void {
  if (step === 'ask') return ask(flow, reply);
  if (!flow.isAsking) return reply('Il n’y a plus de découpe à confirmer.');
  if (step === 'cancel') {
    flow.cancel();
    return reply('D’accord, je ne lance pas la découpe.');
  }
  flow.confirm();
  reply('Je lance la découpe du plateau.');
}

/** Ce que le petit panneau affiche à côté de l'Assistant. */
export interface SliceHudWarning {
  count: number;
  triangles: number;
  /** Seuil de sécurité de l'algorithme : repère de la jauge. */
  threshold: number;
  algorithm: string;
}

export function sliceHudSummary({ count, triangles, algorithm }: SliceHudWarning): { title: string; facts: string } {
  return {
    title: count > 1 ? 'Modèles volumineux' : 'Modèle volumineux',
    facts: `${triangles.toLocaleString('fr-FR')} facettes · ${algorithm}`,
  };
}

/** Nombre de segments de la jauge qui restent sous le seuil ; les suivants sont le dépassement (au moins un). */
export function segmentsUnderThreshold(triangles: number, threshold: number, segments: number): number {
  return Math.min(segments - 1, Math.round((segments * threshold) / Math.max(triangles, 1)));
}
