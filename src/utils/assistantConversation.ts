/**
 * État de l'Assistant côté interface : un réducteur pur, alimenté par les messages du service
 * (`assistantProtocol.ts`) et par les événements du client (démarrage, arrêt, connexion perdue).
 * Aucune logique d'affichage ici : l'apparence (sphère, texte qui s'écrit) se déduit de cet état.
 */
import type { AssistantServerMessage } from './assistantProtocol';

type AssistantPhase = 'off' | 'starting' | 'loading' | 'ready' | 'error';
export type AssistantLoadingStep = 'stt' | 'llm' | 'tts';

export interface AssistantTurn {
  id: number;
  /** Ce que l'utilisateur a dit ou écrit. */
  user: string;
  /** Phrase dite à voix haute : le titre de la réponse (s'écrit phrase par phrase pendant que la voix parle). */
  speech: string;
  /** Le texte parlé est complet (plus aucune phrase ne viendra s'ajouter). */
  speechDone: boolean;
  /** Explication écrite, qui arrive au fil de la génération : le corps de la réponse. */
  display: string;
  done: boolean;
  /** Message d'échec de cette réponse (`''` si elle a réussi). */
  failed: string;
  /** L'Assistant a refusé cette demande par nature (vulgaire, dangereuse…). */
  refused: boolean;
}

/** Place occupée par la conversation dans la fenêtre du modèle (en jetons) : pleine, elle ne peut plus être continuée. */
export interface AssistantContext {
  used: number;
  total: number;
  /** Fenêtre du modèle en jetons (0 : inconnue). Elle dépend de la puissance de la carte graphique. */
  window: number;
  full: boolean;
}

export interface AssistantState {
  phase: AssistantPhase;
  step: AssistantLoadingStep | null;
  /** Raison de l'erreur quand `phase === 'error'`. */
  error: string;
  /** Panne du modèle de texte signalée par le service (`''` sans panne) : le service tourne encore, mais ne répond plus. */
  fault: string;
  mic: { level: number; paused: boolean; problem: string };
  /** Texte provisoire de l'utilisateur pendant qu'il parle. */
  partial: string;
  turns: AssistantTurn[];
  thinking: boolean;
  speaking: boolean;
  /** Débit d'écriture mesuré du modèle (caractères par seconde), pour régler l'animation d'apparition. */
  charsPerS: number;
  context: AssistantContext;
}

export type AssistantAction =
  | { kind: 'start' }
  | { kind: 'stopped' }
  /** Nouvelle conversation demandée par l'utilisateur : l'affichage est vidé tout de suite (le service fait de même). */
  | { kind: 'clear' }
  | { kind: 'connection-lost' }
  | { kind: 'server'; message: AssistantServerMessage };

export const initialAssistantState: AssistantState = {
  phase: 'off',
  step: null,
  error: '',
  fault: '',
  mic: { level: 0, paused: false, problem: '' },
  partial: '',
  turns: [],
  thinking: false,
  speaking: false,
  charsPerS: 0,
  context: { used: 0, total: 1, window: 0, full: false },
};

const STEPS: Record<string, AssistantLoadingStep> = { loading_stt: 'stt', loading_llm: 'llm', loading_tts: 'tts' };

function updateTurn(state: AssistantState, id: number, change: (turn: AssistantTurn) => AssistantTurn): AssistantState {
  if (!state.turns.some((t) => t.id === id)) return state;
  return { ...state, turns: state.turns.map((t) => (t.id === id ? change(t) : t)) };
}

function applyStatus(state: AssistantState, phase: string, detail: string): AssistantState {
  if (phase === 'ready') return { ...state, phase: 'ready', step: null, error: '' };
  if (phase === 'error') return { ...state, phase: 'error', step: null, error: detail };
  return { ...state, phase: 'loading', step: STEPS[phase] ?? state.step };
}

function applyReply(state: AssistantState, message: AssistantServerMessage): AssistantState {
  switch (message.type) {
    case 'reply_speech_delta':
      return updateTurn(state, message.id, (t) => ({ ...t, speech: t.speech + message.text }));
    case 'reply_speech':
      return updateTurn(state, message.id, (t) => ({ ...t, speech: message.text, speechDone: true }));
    case 'reply_display_delta':
      return updateTurn(state, message.id, (t) => ({ ...t, display: t.display + message.text }));
    case 'reply_display':
      return updateTurn(state, message.id, (t) => ({ ...t, display: message.text }));
    case 'error':
      return message.where === 'llm' ? { ...state, fault: message.message } : state;
    case 'refusal':
      return updateTurn(state, message.id, (t) => ({ ...t, refused: true }));
    case 'reply_done':
      return updateTurn(state, message.id, (t) => ({ ...t, done: true, failed: message.error }));
    default:
      return state;
  }
}

function applyServer(state: AssistantState, message: AssistantServerMessage): AssistantState {
  switch (message.type) {
    case 'status':
      return applyStatus(state, message.phase, message.detail);
    case 'mic':
      return { ...state, mic: { level: message.level, paused: message.paused, problem: message.problem } };
    case 'transcript_partial':
      return { ...state, partial: message.text };
    case 'transcript_final':
      return {
        ...state,
        partial: '',
        turns: [
          ...state.turns,
          { id: message.id, user: message.text, speech: '', speechDone: false, display: '', done: false, failed: '', refused: false },
        ],
      };
    case 'thinking':
      return { ...state, thinking: message.active };
    case 'speaking':
      return { ...state, speaking: message.active };
    case 'reply_rate':
      return { ...state, charsPerS: message.charsPerS };
    case 'context':
      return { ...state, context: { used: message.used, total: Math.max(1, message.total), window: message.window, full: message.full } };
    default:
      return applyReply(state, message);
  }
}

export function assistantReducer(state: AssistantState, action: AssistantAction): AssistantState {
  switch (action.kind) {
    case 'start':
      return { ...initialAssistantState, phase: 'starting' };
    case 'stopped':
      return initialAssistantState;
    case 'clear':
      return { ...state, turns: [], partial: '', thinking: false, speaking: false, context: { ...state.context, used: 0, full: false } };
    case 'connection-lost':
      return state.phase === 'off'
        ? state
        : { ...state, phase: 'error', step: null, error: 'Connexion à l’Assistant perdue.', speaking: false, thinking: false };
    case 'server':
      return state.phase === 'off' ? state : applyServer(state, action.message);
  }
}

/** Ce que la sphère doit montrer : un état de la bibliothèque `thinking-orbs`, ou l'animation « micro en panne ». */
export type AssistantOrbLook =
  | { kind: 'orb'; state: 'idle' | 'searching' | 'reasoning' | 'background' | 'retrying'; variant?: 'lighthouse' }
  | { kind: 'mic-off' };

/**
 * Correspondance activité -> sphère (décision de l'utilisateur, 2026-11-29) : chargement = recherche (phare) ;
 * écoute = repos ; génération = raisonnement ; parole = tâches de fond ; micro en panne = micro barré.
 * Les états « outils » (working) et « souris » (using) viendront avec les actions sur le logiciel.
 */
export function assistantOrbLook(state: AssistantState): AssistantOrbLook {
  if (state.phase === 'starting' || state.phase === 'loading') return { kind: 'orb', state: 'searching', variant: 'lighthouse' };
  if (state.phase === 'error') return { kind: 'orb', state: 'retrying' };
  if (state.phase === 'off') return { kind: 'orb', state: 'idle' };
  if (state.mic.problem) return { kind: 'mic-off' };
  if (state.speaking) return { kind: 'orb', state: 'background' };
  const last = state.turns[state.turns.length - 1];
  if (state.thinking || (last && !last.done)) return { kind: 'orb', state: 'reasoning' };
  return { kind: 'orb', state: 'idle' };
}

/** Réponse dont le dernier refus signale la sphère (elle vire au rose-rouge un instant quand il change), ou null. */
export function lastRefusal(state: AssistantState): number | null {
  const last = state.turns[state.turns.length - 1];
  return last?.refused ? last.id : null;
}

/** L'Assistant est en panne : service arrêté, injoignable, ou modèle de texte qui ne répond plus. */
export function assistantBroken(state: AssistantState): boolean {
  return state.phase === 'error' || state.fault !== '';
}

/** Une conversation est affichée (au moins une prise de parole, ou une phrase en cours). */
export function conversationStarted(state: AssistantState): boolean {
  return state.turns.length > 0 || state.partial !== '';
}

/** Jetons de la fenêtre qui ne sont pas à la conversation (message système, place d'une réponse) : sert à déduire la fenêtre d'un service ancien. */
const WINDOW_OVERHEAD_ESTIMATE = 1300;

/** Fenêtre du modèle en jetons : celle annoncée par le service, ou, pour un service qui ne l'annonce pas, déduite de la capacité. */
export function contextWindow(context: AssistantContext): number {
  return context.window > 0 ? context.window : context.total > 1 ? context.total + WINDOW_OVERHEAD_ESTIMATE : 0;
}

/** Part du contexte occupée, de 0 à 100 (arrondie à l'entier). */
export function contextPercent(context: AssistantContext): number {
  return context.full ? 100 : Math.min(100, Math.max(0, Math.round((context.used / context.total) * 100)));
}

/** Texte de l'étape de chargement (vraies étapes du service, COM.md `status.phase`). */
export function loadingLabel(step: AssistantLoadingStep | null): string {
  const base = 'Chargement des modèles locaux…';
  if (step === 'stt') return `${base} (écoute)`;
  if (step === 'llm') return `${base} (modèle de texte)`;
  if (step === 'tts') return `${base} (voix)`;
  return base;
}

/** L'IA a fini de répondre et de parler : la bulle utilisateur d'attente s'affiche (« Parlez à l'Assistant... », ou « Saisie interrompue » si l'écoute est en pause). */
export function awaitingUser(state: AssistantState): boolean {
  const last = state.turns[state.turns.length - 1];
  if (!last || state.phase !== 'ready') return false;
  const answered = last.done && last.speechDone && last.failed === '';
  return answered && !state.speaking && !state.thinking && state.partial === '' && !state.context.full;
}

/** L'Assistant est en ligne ET à l'écoute : les modèles sont chargés et l'écoute n'est pas interrompue. Sinon sa sphère est blanche. */
export function assistantListening(state: AssistantState): boolean {
  return state.phase === 'ready' && !state.mic.paused;
}
