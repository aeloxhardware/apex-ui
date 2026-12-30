import { useCallback, useEffect, useReducer, useRef } from 'react';
import { runAssistantAction } from '@/utils/assistantActions';
import { AssistantConnection } from '@/utils/assistantClient';
import { assistantReducer, initialAssistantState, type AssistantState } from '@/utils/assistantConversation';
import { createSpeechLevels, freshBands, type Levels } from '@/utils/assistantLevels';
import { ASSISTANT_DEFAULT_PORT, type AssistantServerMessage } from '@/utils/assistantProtocol';

/** Délai laissé au service pour répondre : lancé par Electron (modèles longs à charger mais socket ouvert tout de suite) ou à la main. */
const CONNECT_TIMEOUT_DESKTOP_MS = 20000;
const CONNECT_TIMEOUT_BROWSER_MS = 4000;

type Order = Extract<AssistantServerMessage, { type: 'action' }>;

/** Exécute un ordre reconnu par le service et lui rend compte de ce qui a été fait. */
async function obey(link: AssistantConnection, { id, tool, args }: Order): Promise<void> {
  link.send({ type: 'action_result', id, ...(await runAssistantAction(tool, args)) });
}

export interface AssistantControls {
  state: AssistantState;
  /** Lance le service et s'y connecte (sans effet s'il est déjà lancé). */
  start: () => Promise<void>;
  /** Arrête le service (déchargement des modèles) et remet la conversation à zéro. */
  stop: () => Promise<void>;
  ask: (text: string) => void;
  pause: () => void;
  resume: () => void;
  /** Niveaux de la voix de l'Assistant à cet instant (lissés), lus à chaque image par la sphère audio : pas de rendu React. */
  speechLevels: () => Levels;
  /** Nouvelle conversation : efface celle-ci (affichage et mémoire du service) et recommence à zéro. */
  clearConversation: () => void;
}

/**
 * L'Assistant côté interface : état de la conversation (réducteur), connexion au service et commandes.
 * Dans l'application de bureau, Electron lance le service ; dans un navigateur (développement), on se connecte à un
 * service lancé à la main sur le port par défaut.
 */
export function useAssistant(): AssistantControls {
  const [state, dispatch] = useReducer(assistantReducer, initialAssistantState);
  const connection = useRef<AssistantConnection | null>(null);
  const intentionalClose = useRef(false);
  // Les niveaux arrivent ~40 fois par seconde : ils ne passent pas par le réducteur (pas de rendu), le visualiseur les lit.
  const levels = useRef({ bands: [] as readonly number[], at: 0 });
  const speech = useRef<(() => Levels) | null>(null);
  const phase = useRef(state.phase);
  phase.current = state.phase;

  const start = useCallback(async () => {
    if (phase.current !== 'off' && phase.current !== 'error') return;
    intentionalClose.current = false;
    dispatch({ kind: 'start' });
    const desktop = window.apexDesktop?.assistant;
    let port = ASSISTANT_DEFAULT_PORT;
    if (desktop) {
      const launched = await desktop.start();
      if (!launched.ok) {
        dispatch({ kind: 'server', message: { type: 'status', phase: 'error', detail: launched.error } });
        return;
      }
      port = launched.port;
    }
    const link = new AssistantConnection({
      onMessage: (message) => {
        if (message.type === 'speech_levels') levels.current = { bands: message.bands, at: performance.now() };
        else if (message.type === 'action') void obey(link, message);
        else dispatch({ kind: 'server', message });
      },
      onClose: () => {
        if (!intentionalClose.current) dispatch({ kind: 'connection-lost' });
      },
    });
    connection.current = link;
    try {
      await link.openWithRetry(port, desktop ? CONNECT_TIMEOUT_DESKTOP_MS : CONNECT_TIMEOUT_BROWSER_MS);
    } catch {
      const detail = desktop
        ? 'Connexion à l’Assistant impossible.'
        : 'Le service de l’Assistant n’est pas lancé (hors application de bureau, lancez assistant_service.py).';
      dispatch({ kind: 'server', message: { type: 'status', phase: 'error', detail } });
    }
  }, []);

  const stop = useCallback(async () => {
    intentionalClose.current = true;
    connection.current?.send({ type: 'shutdown' });
    connection.current?.close();
    connection.current = null;
    await window.apexDesktop?.assistant?.stop();
    dispatch({ kind: 'stopped' });
    phase.current = 'off'; // un `start` enchaîné (rechargement) n'attend pas le rendu suivant
  }, []);

  useEffect(
    () => () => {
      intentionalClose.current = true;
      connection.current?.close();
    },
    [],
  );

  return {
    state,
    start,
    stop,
    ask: useCallback((text: string) => connection.current?.send({ type: 'ask', text }), []),
    pause: useCallback(() => connection.current?.send({ type: 'pause' }), []),
    resume: useCallback(() => connection.current?.send({ type: 'resume' }), []),
    speechLevels: useCallback(() => {
      speech.current ??= createSpeechLevels(() => freshBands(levels.current.bands, levels.current.at, performance.now()));
      return speech.current();
    }, []),
    clearConversation: useCallback(() => {
      dispatch({ kind: 'clear' });
      connection.current?.send({ type: 'reset_conversation' });
    }, []),
  };
}
