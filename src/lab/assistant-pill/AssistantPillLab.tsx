import { useEffect, useMemo, useReducer, useRef } from 'react';
import { emitApex } from '@/events/apexEvents';
import { AssistantCorner } from '@/components/assistant/AssistantCorner';
import type { AssistantPanel } from '@/components/assistant/useAssistantPanel';
import { CornerGlassCircle } from '@/components/CornerGlassCircle';
import { assistantReducer, initialAssistantState } from '@/utils/assistantConversation';
import { createSpeechLevels, SPECTRUM_SIZE } from '@/utils/assistantLevels';
import { SCENARIOS, toAction, type ScenarioName } from './scenarios';

/**
 * Banc d'essai de la pilule de l'Assistant : fond neutre + le vrai composant du coin.
 *  - `?mock=ready|conversation|loading|micoff|error|confirm|closed` : scénario simulé, rejoué à l'ouverture de la page ;
 *  - `?side=left` : au coin inférieur gauche, comme dans l'application ;
 *  - `?live` : branché sur le vrai service (à lancer à la main : `assistant_service.py`, port 8765) ; un clic sur la sphère ouvre.
 */
const noop = () => undefined;

/** Voix simulée : des niveaux qui bougent comme une phrase (syllabes, pauses), pour voir le visualiseur sans service. */
function fakeSpectrum(speaking: boolean): readonly number[] {
  if (!speaking) return new Array<number>(SPECTRUM_SIZE).fill(0);
  const t = performance.now() / 1000;
  const syllable = Math.max(0, Math.sin(t * 9)) * (0.5 + 0.5 * Math.sin(t * 1.7));
  return Array.from({ length: SPECTRUM_SIZE }, (_, i) => {
    const tilt = 1 - 0.7 * (i / SPECTRUM_SIZE); // la voix est plus forte dans le grave
    return Math.min(1, syllable * tilt * (0.35 + 0.65 * Math.abs(Math.sin(t * (3 + i * 0.4) + i))));
  });
}

function MockCorner({ scenario, side }: { scenario: ScenarioName; side: 'left' | 'right' }) {
  const def = SCENARIOS[scenario];
  const [state, dispatch] = useReducer(assistantReducer, initialAssistantState);
  useEffect(() => {
    def.first?.forEach(dispatch);
    const timers = def.steps.map((step) => window.setTimeout(() => dispatch(toAction(step)), step.at));
    return () => timers.forEach(window.clearTimeout);
  }, [def]);
  const speaking = useRef(state.speaking);
  speaking.current = state.speaking;
  const levels = useRef(createSpeechLevels(() => fakeSpectrum(speaking.current)));
  const panel: AssistantPanel = useMemo(
    () => ({
      assistant: {
        state,
        start: async () => undefined,
        stop: async () => undefined,
        ask: noop,
        pause: noop,
        resume: noop,
        speechLevels: () => levels.current(),
        clearConversation: () => dispatch({ kind: 'clear' }),
      },
      open: def.open,
      confirming: def.confirming ?? false,
      toggle: noop,
      unload: noop,
      keepLoaded: noop,
    }),
    [state, def],
  );
  return <AssistantCorner panel={panel} side={side} />;
}

export default function AssistantPillLab() {
  const params = new URLSearchParams(window.location.search);
  const box = Number(params.get('box'));
  // `?box=<px>` : simule la boîte de tranchage dont le bas est à cette ordonnée (l'Assistant doit se ranger à côté).
  useEffect(() => {
    if (box > 0)
      emitApex('apex-slicing-box', {
        bottom: box,
        left: window.innerWidth - 400,
        viewport: window.innerHeight,
        screenWidth: window.innerWidth,
      });
  }, [box]);
  const mock = params.get('mock');
  const scenario = mock && mock in SCENARIOS ? (mock as ScenarioName) : null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 30% 20%, #2a3550 0%, #0e1422 60%, #070a12 100%)' }}>
      {scenario ? <MockCorner scenario={scenario} side={params.get('side') === 'left' ? 'left' : 'right'} /> : <CornerGlassCircle />}
    </div>
  );
}
