/**
 * Connexion de l'interface au service de l'Assistant (WebSocket local, protocole de `assistantProtocol.ts`).
 * Aucun état d'affichage ici : la connexion transmet les messages lus, et prévient quand elle se ferme.
 */
import {
  ASSISTANT_PROTOCOL,
  parseServerMessage,
  serializeClientMessage,
  type AssistantClientMessage,
  type AssistantServerMessage,
} from './assistantProtocol';

/** Le strict nécessaire d'un WebSocket (permet de le remplacer dans les tests). */
export interface SocketLike {
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
  onerror: (() => void) | null;
  send: (data: string) => void;
  close: () => void;
}

export type SocketFactory = (url: string) => SocketLike;

export interface AssistantConnectionEvents {
  onMessage: (message: AssistantServerMessage) => void;
  /** La connexion s'est fermée (volontairement ou non). */
  onClose: () => void;
}

/** WebSocket du navigateur, réduit à `SocketLike`. */
const browserSocket: SocketFactory = (url) => {
  const ws = new WebSocket(url);
  const socket: SocketLike = {
    onmessage: null,
    onclose: null,
    onerror: null,
    send: (data) => ws.send(data),
    close: () => ws.close(),
  };
  ws.onmessage = (event) => socket.onmessage?.({ data: event.data });
  ws.onclose = () => socket.onclose?.();
  ws.onerror = () => socket.onerror?.();
  return socket;
};

export class AssistantConnection {
  private socket: SocketLike | null = null;

  constructor(
    private readonly events: AssistantConnectionEvents,
    private readonly factory: SocketFactory = browserSocket,
  ) {}

  /** Ouvre la connexion et attend le `hello` du service ; échoue si elle est refusée ou si le protocole diffère. */
  open(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const socket = this.factory(`ws://127.0.0.1:${port}`);
      this.socket = socket;
      let greeted = false;
      socket.onmessage = (event) => {
        const message = parseServerMessage(event.data);
        if (!message) return; // type inconnu : ignoré (rétrocompatibilité)
        if (!greeted) {
          greeted = true;
          if (message.type === 'hello' && message.protocol !== ASSISTANT_PROTOCOL) {
            reject(new Error(`Version du protocole de l’Assistant non prise en charge (${message.protocol}).`));
            this.close();
            return;
          }
          resolve();
        }
        this.events.onMessage(message);
      };
      socket.onerror = () => reject(new Error('Connexion à l’Assistant impossible.'));
      socket.onclose = () => {
        if (this.socket === socket) this.socket = null;
        reject(new Error('Connexion à l’Assistant fermée.')); // sans effet si la connexion était déjà ouverte
        if (greeted) this.events.onClose(); // un essai raté (service pas encore prêt) n'est pas une perte
      };
    });
  }

  /** Réessaie jusqu'à `timeoutMs` : le service ouvre son socket très tôt, mais Electron vient de le lancer. */
  async openWithRetry(
    port: number,
    timeoutMs: number,
    wait: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
  ): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      try {
        await this.open(port);
        return;
      } catch (error) {
        if (Date.now() >= deadline) throw error;
        await wait(250);
      }
    }
  }

  send(message: AssistantClientMessage): void {
    this.socket?.send(serializeClientMessage(message));
  }

  close(): void {
    const socket = this.socket;
    this.socket = null;
    socket?.close();
  }
}
