import { useEffect, useRef } from 'react';
import type { AssistantControls } from '@/hooks/useAssistant';
import { assistantBroken } from '@/utils/assistantConversation';
import { MAX_RELOADS, RELOAD_DELAY_MS } from '@/utils/assistantRecovery';

/** Recharge l'Assistant (arrêt puis relance du service) quand il est ouvert et en panne. Vrai tant qu'un essai est en vue. */
export function useAssistantRecovery({ state, start, stop }: AssistantControls, open: boolean): boolean {
  const attempts = useRef(0);
  const broken = assistantBroken(state);
  if (state.phase === 'ready' && !broken) attempts.current = 0;
  useEffect(() => {
    if (!broken || !open || attempts.current >= MAX_RELOADS) return undefined;
    const timer = window.setTimeout(() => {
      attempts.current += 1;
      void stop().then(start);
    }, RELOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [broken, open, start, stop]);
  return broken && attempts.current < MAX_RELOADS;
}
