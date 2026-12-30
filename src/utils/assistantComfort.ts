/**
 * Quand l'utilisateur parle de suicide (décision de l'utilisateur, 2026-12-28) : le mot est surligné en bleu dans sa bulle et la
 * sphère de l'Assistant se rassemble en un visage bienveillant. La réponse dite, elle, est écrite côté service
 * (`research/assistant/distress.py`).
 */
import type { AssistantState } from './assistantConversation';

/** Le mot et ses formes (suicide, suicider, suicidaire…) ; le groupe fait garder le mot par `split`. */
const SUICIDE_WORD = /(suicid\p{L}*)/iu;

export interface TextPart {
  text: string;
  sensitive: boolean;
}

/** La phrase découpée en morceaux, ceux à surligner étant marqués. */
export function sensitiveParts(text: string): TextPart[] {
  return text
    .split(SUICIDE_WORD)
    .map((part, i) => ({ text: part, sensitive: i % 2 === 1 }))
    .filter((part) => part.text !== '');
}

/** La dernière prise de parole de l'utilisateur (en cours, ou la dernière envoyée) parle-t-elle de suicide ? */
export function needsComfort(state: AssistantState): boolean {
  const said = state.partial || (state.turns[state.turns.length - 1]?.user ?? '');
  return SUICIDE_WORD.test(said);
}
