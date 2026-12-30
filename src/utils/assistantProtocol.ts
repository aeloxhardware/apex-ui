/**
 * Protocole du service de l'Assistant (`research/assistant/COM.md`, section 3) : WebSocket local, un objet JSON
 * par message. Règle de rétrocompatibilité : un type ou un champ inconnu est ignoré, jamais une erreur.
 * Le service (Python) est la seule autorité sur l'état ; l'interface ne déduit rien.
 */

export const ASSISTANT_PROTOCOL = 1;
/** Port par défaut du service (sans passerelle Electron : développement, service lancé à la main). */
export const ASSISTANT_DEFAULT_PORT = 8765;

type AssistantLoadingPhase = 'loading_stt' | 'loading_llm' | 'loading_tts';

export type AssistantServerMessage =
  | { type: 'hello'; protocol: number }
  | { type: 'status'; phase: AssistantLoadingPhase | 'ready' | 'error'; detail: string }
  | { type: 'machine'; gpu: string | null; sttModel: string; sttDevice: string; tts: string; llm: string; llmOffload: string }
  | { type: 'mic'; level: number; paused: boolean; problem: string; echo: string }
  | { type: 'transcript_partial'; text: string }
  | { type: 'transcript_final'; id: number; text: string }
  | { type: 'thinking'; active: boolean; id: number }
  | { type: 'reply_speech_delta'; id: number; text: string }
  | { type: 'reply_speech'; id: number; text: string }
  | { type: 'reply_display_delta'; id: number; text: string }
  | { type: 'reply_rate'; id: number; charsPerS: number }
  | { type: 'reply_display'; id: number; text: string }
  | { type: 'reply_done'; id: number; error: string }
  /** L'Assistant refuse la demande `id` par nature (vulgaire, dangereuse…), pas par incapacité. */
  | { type: 'refusal'; id: number }
  /** Ordre reconnu par le service : l'interface l'exécute et répond par `action_result`. */
  | { type: 'action'; id: number; tool: string; args: Record<string, unknown> }
  | { type: 'speaking'; active: boolean }
  | { type: 'speech_levels'; bands: number[] }
  | { type: 'context'; used: number; total: number; window: number; full: boolean }
  | { type: 'error'; where: string; message: string }
  | { type: 'pong' };

export type AssistantClientMessage =
  | { type: 'pause' | 'resume' | 'stop_speaking' | 'reset_conversation' | 'ping' | 'shutdown' }
  | { type: 'ask'; text: string }
  /** Compte rendu d'un ordre exécuté : la phrase que l'Assistant dit. */
  | { type: 'action_result'; id: number; message: string; confirm?: boolean };

type Fields = Record<string, unknown>;

const str = (o: Fields, k: string): string => (typeof o[k] === 'string' ? o[k] : '');
const num = (o: Fields, k: string): number => (typeof o[k] === 'number' && Number.isFinite(o[k]) ? o[k] : 0);
const bool = (o: Fields, k: string): boolean => o[k] === true;
const fields = (o: Fields, k: string): Fields => {
  const value = o[k];
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Fields) : {};
};
const numbers = (o: Fields, k: string): number[] => {
  const value = o[k];
  return Array.isArray(value) ? value.map((v) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0)) : [];
};

const LOADING = new Set(['loading_stt', 'loading_llm', 'loading_tts', 'ready', 'error']);

const PARSERS: Record<string, (o: Fields) => AssistantServerMessage | null> = {
  hello: (o) => ({ type: 'hello', protocol: num(o, 'protocol') }),
  status: (o) => {
    const phase = str(o, 'phase');
    return LOADING.has(phase)
      ? { type: 'status', phase: phase as AssistantLoadingPhase | 'ready' | 'error', detail: str(o, 'detail') }
      : null;
  },
  machine: (o) => ({
    type: 'machine',
    gpu: typeof o.gpu === 'string' ? o.gpu : null,
    sttModel: str(o, 'stt_model'),
    sttDevice: str(o, 'stt_device'),
    tts: str(o, 'tts'),
    llm: str(o, 'llm'),
    llmOffload: str(o, 'llm_offload'),
  }),
  mic: (o) => ({ type: 'mic', level: num(o, 'level'), paused: bool(o, 'paused'), problem: str(o, 'problem'), echo: str(o, 'echo') }),
  transcript_partial: (o) => ({ type: 'transcript_partial', text: str(o, 'text') }),
  transcript_final: (o) => ({ type: 'transcript_final', id: num(o, 'id'), text: str(o, 'text') }),
  thinking: (o) => ({ type: 'thinking', active: bool(o, 'active'), id: num(o, 'id') }),
  reply_speech_delta: (o) => ({ type: 'reply_speech_delta', id: num(o, 'id'), text: str(o, 'text') }),
  reply_speech: (o) => ({ type: 'reply_speech', id: num(o, 'id'), text: str(o, 'text') }),
  reply_display_delta: (o) => ({ type: 'reply_display_delta', id: num(o, 'id'), text: str(o, 'text') }),
  reply_rate: (o) => ({ type: 'reply_rate', id: num(o, 'id'), charsPerS: num(o, 'chars_per_s') }),
  reply_display: (o) => ({ type: 'reply_display', id: num(o, 'id'), text: str(o, 'text') }),
  reply_done: (o) => ({ type: 'reply_done', id: num(o, 'id'), error: str(o, 'error') }),
  refusal: (o) => ({ type: 'refusal', id: num(o, 'id') }),
  action: (o) => ({ type: 'action', id: num(o, 'id'), tool: str(o, 'tool'), args: fields(o, 'args') }),
  speaking: (o) => ({ type: 'speaking', active: bool(o, 'active') }),
  context: (o) => ({ type: 'context', used: num(o, 'used'), total: num(o, 'total'), window: num(o, 'window'), full: bool(o, 'full') }),
  speech_levels: (o) => ({ type: 'speech_levels', bands: numbers(o, 'bands') }),
  error: (o) => ({ type: 'error', where: str(o, 'where'), message: str(o, 'message') }),
  pong: () => ({ type: 'pong' }),
};

/** Lit un message du service. Retourne `null` pour tout ce qui n'est pas un message connu (ignoré par l'appelant). */
export function parseServerMessage(raw: unknown): AssistantServerMessage | null {
  let value: unknown = raw;
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const fields = value as Fields;
  const parse = typeof fields.type === 'string' ? PARSERS[fields.type] : undefined;
  return parse ? parse(fields) : null;
}

export function serializeClientMessage(message: AssistantClientMessage): string {
  return JSON.stringify(message);
}
