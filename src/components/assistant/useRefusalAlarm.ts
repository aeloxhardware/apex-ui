import { useEffect, useState } from 'react';
import { lastRefusal, type AssistantState } from '@/utils/assistantConversation';

/** Durée minimale de l'alerte, ms : la réponse écrite d'avance est « finie » avant que la voix n'ait commencé à la dire. */
const MIN_ALARM_MS = 1500;

/** Un refus est-il à l'écran ? Vrai jusqu'à la fin de la réponse, écrite et dite. */
export function useRefusalAlarm(state: AssistantState): boolean {
  const refusal = lastRefusal(state);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (refusal === null) return undefined;
    setHeld(true);
    const timer = window.setTimeout(() => setHeld(false), MIN_ALARM_MS);
    return () => window.clearTimeout(timer);
  }, [refusal]);
  const answering = state.speaking || !(state.turns[state.turns.length - 1]?.done ?? true);
  return refusal !== null && (held || answering);
}
