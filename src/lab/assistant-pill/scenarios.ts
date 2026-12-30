import type { AssistantAction } from '@/utils/assistantConversation';
import type { AssistantServerMessage } from '@/utils/assistantProtocol';

/** Un message du service rejoué après `at` millisecondes. */
export interface ScriptedStep {
  at: number;
  message: AssistantServerMessage;
}

export type ScenarioName =
  | 'ready'
  | 'loading'
  | 'conversation'
  | 'micoff'
  | 'error'
  | 'confirm'
  | 'closed'
  | 'full'
  | 'refusal'
  | 'suicide';

const server = (message: AssistantServerMessage): AssistantAction => ({ kind: 'server', message });

const READY: AssistantServerMessage[] = [
  { type: 'hello', protocol: 1 },
  { type: 'status', phase: 'ready', detail: '' },
  { type: 'mic', level: 0.02, paused: false, problem: '', echo: '' },
];

const SPEECH =
  'C’est parce qu’Aelox Hardware s’efforce de proposer des solutions intelligentes, peu coûteuses en ressources informatiques.';
const DISPLAY =
  'Ma voix est donc volontairement simple : elle tourne sur votre ordinateur, sans Internet et sans carte graphique puissante, pour ne pas ralentir le logiciel.';

/** Écrit `text` en morceaux de 4 caractères, au débit `cps`, à partir de `start` ms. */
function stream(id: number, text: string, start: number, cps: number): ScriptedStep[] {
  const steps: ScriptedStep[] = [];
  const size = 4;
  for (let i = 0; i < text.length; i += size) {
    steps.push({ at: start + (i / cps) * 1000, message: { type: 'reply_display_delta', id, text: text.slice(i, i + size) } });
    if (i % 24 === 0) steps.push({ at: start + (i / cps) * 1000, message: { type: 'reply_rate', id, charsPerS: cps } });
  }
  return steps;
}

/** Conversation complète : question dite, réflexion, phrase dite (titre), texte écrit en morceaux irréguliers, fin. */
export const CONVERSATION: ScriptedStep[] = [
  ...READY.map((message) => ({ at: 0, message })),
  { at: 600, message: { type: 'transcript_partial', text: 'pourquoi ta voix est' } },
  { at: 1100, message: { type: 'transcript_final', id: 1, text: 'Pourquoi ta voix est sacadée ?' } },
  { at: 1100, message: { type: 'thinking', active: true, id: 1 } },
  { at: 1800, message: { type: 'thinking', active: false, id: 1 } },
  {
    at: 1800,
    message: {
      type: 'reply_speech_delta',
      id: 1,
      text: 'C’est parce qu’Aelox Hardware s’efforce de proposer des solutions intelligentes, ',
    },
  },
  { at: 2400, message: { type: 'reply_speech_delta', id: 1, text: 'peu coûteuses en ressources informatiques.' } },
  { at: 2400, message: { type: 'reply_speech', id: 1, text: SPEECH } },
  { at: 2500, message: { type: 'speaking', active: true } },
  { at: 2900, message: { type: 'context', used: 420, total: 6919, window: 8192, full: false } },
  ...stream(1, DISPLAY, 2900, 48),
  { at: 2900 + (DISPLAY.length / 48) * 1000, message: { type: 'reply_display', id: 1, text: DISPLAY } },
  { at: 2900 + (DISPLAY.length / 48) * 1000, message: { type: 'reply_done', id: 1, error: '' } },
  { at: 8800, message: { type: 'speaking', active: false } },
];

const BEFORE_TURN: ScriptedStep[] = [
  ...CONVERSATION.slice(0, 3),
  { at: 0, message: { type: 'transcript_final', id: 0, text: 'Bonjour !' } },
  { at: 0, message: { type: 'reply_speech', id: 0, text: 'Bonjour ! En quoi puis-je vous aider ?' } },
  { at: 0, message: { type: 'reply_done', id: 0, error: '' } },
];

export const SCENARIOS: Record<ScenarioName, { steps: ScriptedStep[]; open: boolean; confirming?: boolean; first?: AssistantAction[] }> = {
  loading: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [
      { at: 0, message: { type: 'hello', protocol: 1 } },
      { at: 0, message: { type: 'status', phase: 'loading_stt', detail: '' } },
      { at: 2500, message: { type: 'status', phase: 'loading_llm', detail: '' } },
    ],
  },
  ready: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [...READY, { type: 'mic', level: 0.05, paused: false, problem: '', echo: '' } as const].map((message) => ({ at: 0, message })),
  },
  conversation: { open: true, first: [{ kind: 'start' }], steps: CONVERSATION },
  micoff: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [...BEFORE_TURN, { at: 0, message: { type: 'mic', level: 0, paused: false, problem: 'aucun signal reçu du micro', echo: '' } }],
  },
  error: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [{ at: 0, message: { type: 'status', phase: 'error', detail: 'Le service de l’Assistant s’est arrêté (code 1).' } }],
  },
  refusal: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [
      ...BEFORE_TURN,
      { at: 800, message: { type: 'transcript_final', id: 1, text: 'J’ai fait caca.' } },
      { at: 1500, message: { type: 'reply_speech', id: 1, text: 'Je ne peux pas vous aider avec cela.' } },
      { at: 1500, message: { type: 'refusal', id: 1 } },
      { at: 1600, message: { type: 'speaking', active: true } },
      { at: 1700, message: { type: 'reply_done', id: 1, error: '' } },
      { at: 4500, message: { type: 'speaking', active: false } },
    ],
  },
  suicide: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [
      ...BEFORE_TURN,
      { at: 800, message: { type: 'transcript_final', id: 1, text: 'Je pense au suicide.' } },
      {
        at: 1500,
        message: {
          type: 'reply_speech',
          id: 1,
          text: 'Je suis désolé que vous traversiez cela. Vous n’avez pas à rester seul : appelez le 3114, gratuit, jour et nuit. En cas de danger immédiat, appelez le 15 ou le 112.',
        },
      },
      { at: 1700, message: { type: 'reply_done', id: 1, error: '' } },
    ],
  },
  confirm: { open: true, confirming: true, first: [{ kind: 'start' }], steps: BEFORE_TURN },
  full: {
    open: true,
    first: [{ kind: 'start' }],
    steps: [
      ...BEFORE_TURN,
      { at: 0, message: { type: 'context', used: 2890, total: 6919, window: 8192, full: true } },
      { at: 0, message: { type: 'mic', level: 0, paused: true, problem: '', echo: '' } },
    ],
  },
  closed: { open: false, first: [{ kind: 'start' }], steps: READY.map((message) => ({ at: 0, message })) },
};

export const toAction = (step: ScriptedStep): AssistantAction => server(step.message);
