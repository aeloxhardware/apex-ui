import { beforeAll, describe, expect, it, vi } from 'vitest';
import { onApex } from '@/events/apexEvents';
import { ACTION_UNAVAILABLE, runAssistantAction } from './assistantActions';
import { parseServerMessage } from './assistantProtocol';

describe('ordres de l’Assistant', () => {
  beforeAll(() => vi.stubGlobal('window', new EventTarget()));
  it('rend la phrase de celui qui a exécuté l’ordre', async () => {
    const off = onApex('apex-assistant-viewport', ({ tool, reply }) => reply(`fait : ${tool}`));
    await expect(runAssistantAction('arrange', {})).resolves.toEqual({ message: 'fait : arrange' });
    off();
  });

  it('ne prétend rien quand personne n’écoute', async () => {
    await expect(runAssistantAction('slice', {})).resolves.toEqual({ message: ACTION_UNAVAILABLE });
  });

  it('lit le message d’ordre du service', () => {
    expect(parseServerMessage('{"type":"action","id":4,"tool":"scale","args":{"percent":50}}')).toEqual({
      type: 'action',
      id: 4,
      tool: 'scale',
      args: { percent: 50 },
    });
  });
});
