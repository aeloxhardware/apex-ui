import { describe, expect, it } from 'vitest';
import { AssistantConnection, type SocketLike } from './assistantClient';
import type { AssistantServerMessage } from './assistantProtocol';

class FakeSocket implements SocketLike {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  sent: string[] = [];
  closed = false;
  constructor(readonly url: string) {}
  send = (data: string) => void this.sent.push(data);
  close = () => {
    this.closed = true;
    this.onclose?.();
  };
  receive(raw: string) {
    this.onmessage?.({ data: raw });
  }
}

/** `script[i]` : ce que fait la i-ème tentative de connexion toute seule ('ok' : le service répond, 'fail' : refusée, absent : rien). */
function setup(script: Array<'ok' | 'fail'> = []) {
  const sockets: FakeSocket[] = [];
  const messages: AssistantServerMessage[] = [];
  let closes = 0;
  const connection = new AssistantConnection({ onMessage: (m) => messages.push(m), onClose: () => closes++ }, (url) => {
    const socket = new FakeSocket(url);
    const action = script[sockets.length];
    sockets.push(socket);
    if (action) setTimeout(() => (action === 'ok' ? socket.receive('{"type":"hello","protocol":1}') : socket.onerror?.()), 0);
    return socket;
  });
  return { connection, sockets, messages, closes: () => closes };
}

describe('AssistantConnection', () => {
  it('se connecte à la boucle locale et s’ouvre au `hello` du service', async () => {
    const { connection, sockets, messages } = setup(['ok']);
    await connection.open(8765);
    expect(sockets[0]?.url).toBe('ws://127.0.0.1:8765');
    expect(messages).toEqual([{ type: 'hello', protocol: 1 }]);
  });

  it('refuse un protocole d’une autre version', async () => {
    const { connection, sockets } = setup();
    const opening = connection.open(8765);
    sockets[0]?.receive('{"type":"hello","protocol":2}');
    await expect(opening).rejects.toThrow('protocole');
    expect(sockets[0]?.closed).toBe(true);
  });

  it('ignore les messages inconnus et transmet les autres', async () => {
    const { connection, sockets, messages } = setup(['ok']);
    await connection.open(1);
    sockets[0]?.receive('{"type":"futur"}');
    sockets[0]?.receive('{"type":"speaking","active":true}');
    expect(messages.map((m) => m.type)).toEqual(['hello', 'speaking']);
  });

  it('prévient quand une connexion ouverte se ferme, mais pas pour un essai raté', async () => {
    const { connection, sockets, closes } = setup(['fail', 'ok']);
    await expect(connection.open(1)).rejects.toThrow('impossible');
    sockets[0]?.onclose?.();
    expect(closes()).toBe(0);

    await connection.open(1);
    sockets[1]?.onclose?.();
    expect(closes()).toBe(1);
  });

  it('réessaie tant que le service ne répond pas', async () => {
    const { connection, sockets } = setup(['fail', 'fail', 'ok']);
    const waits: number[] = [];
    await connection.openWithRetry(1, 60_000, async (ms) => void waits.push(ms));
    expect(sockets.length).toBe(3);
    expect(waits).toEqual([250, 250]);
  });

  it('abandonne quand le délai est dépassé', async () => {
    const { connection } = setup(['fail', 'fail']);
    await expect(connection.openWithRetry(1, -1, async () => undefined)).rejects.toThrow('impossible');
  });

  it('envoie les commandes au service puis se ferme', async () => {
    const { connection, sockets } = setup(['ok']);
    await connection.open(1);
    connection.send({ type: 'ask', text: 'Bonjour' });
    expect(JSON.parse(sockets[0]?.sent[0] ?? '{}')).toEqual({ type: 'ask', text: 'Bonjour' });
    connection.close();
    expect(sockets[0]?.closed).toBe(true);
    connection.send({ type: 'ping' }); // après fermeture : sans effet
    expect(sockets[0]?.sent.length).toBe(1);
  });
});
