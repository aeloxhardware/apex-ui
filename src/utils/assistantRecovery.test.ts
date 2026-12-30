import { describe, expect, it } from 'vitest';
import { assistantBroken, assistantReducer, initialAssistantState } from './assistantConversation';
import type { AssistantServerMessage } from './assistantProtocol';

const after = (...messages: AssistantServerMessage[]) =>
  messages.reduce(
    (state, message) => assistantReducer(state, { kind: 'server', message }),
    assistantReducer(initialAssistantState, { kind: 'start' }),
  );

const READY: AssistantServerMessage = { type: 'status', phase: 'ready', detail: '' };

describe('panne de l’Assistant', () => {
  it('service en erreur ou modèle qui ne répond plus', () => {
    expect(assistantBroken(after(READY))).toBe(false);
    expect(assistantBroken(after({ type: 'status', phase: 'error', detail: 'x' }))).toBe(true);
    expect(assistantBroken(after(READY, { type: 'error', where: 'llm', message: 'x' }))).toBe(true);
  });

  it('une conversation pleine ou une erreur de voix ne sont pas des pannes', () => {
    expect(assistantBroken(after(READY, { type: 'reply_done', id: 1, error: 'trop long' }))).toBe(false);
    expect(assistantBroken(after(READY, { type: 'error', where: 'tts', message: 'x' }))).toBe(false);
  });

  it('le rechargement efface la panne', () => {
    const broken = after(READY, { type: 'error', where: 'llm', message: 'x' });
    expect(assistantBroken(assistantReducer(broken, { kind: 'stopped' }))).toBe(false);
  });
});
