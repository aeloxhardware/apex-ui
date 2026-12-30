import { describe, expect, it } from 'vitest';
import { needsComfort, sensitiveParts } from './assistantComfort';
import { assistantReducer, initialAssistantState, type AssistantState } from './assistantConversation';

const say = (state: AssistantState, id: number, text: string): AssistantState =>
  assistantReducer(state, { kind: 'server', message: { type: 'transcript_final', id, text } });

const started = assistantReducer(initialAssistantState, { kind: 'start' });

describe('mot « suicide »', () => {
  it('isole le mot et ses formes, sans toucher au reste', () => {
    expect(sensitiveParts('Je veux me Suicider.')).toEqual([
      { text: 'Je veux me ', sensitive: false },
      { text: 'Suicider', sensitive: true },
      { text: '.', sensitive: false },
    ]);
    expect(sensitiveParts('Quelle température ?')).toEqual([{ text: 'Quelle température ?', sensitive: false }]);
    expect(sensitiveParts('suicide')).toEqual([{ text: 'suicide', sensitive: true }]);
  });

  it('appelle le visage bienveillant tant que la dernière phrase en parle', () => {
    expect(needsComfort(started)).toBe(false);
    const sad = say(started, 1, 'Je pense au suicide');
    expect(needsComfort(sad)).toBe(true);
    expect(needsComfort(sad)).toBe(true);
    expect(needsComfort(say(sad, 2, 'Merci'))).toBe(false);
  });

  it('réagit dès la phrase en cours', () => {
    const speaking = assistantReducer(started, { kind: 'server', message: { type: 'transcript_partial', text: 'je suis suicidaire' } });
    expect(needsComfort(speaking)).toBe(true);
  });
});
