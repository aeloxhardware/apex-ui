import { describe, expect, it } from 'vitest';
import { classifySlowStep, slowStepMessage, SLOW_STEP_MESSAGE, STALLED_STEP_MESSAGE } from './slowStep';

describe('classifySlowStep', () => {
  it('ne dit rien avant dix secondes', () => {
    expect(classifySlowStep(9_999, 9_999)).toBeNull();
  });
  it('signale une étape lente mais qui avance', () => {
    expect(classifySlowStep(10_000, 2_000)).toBe('slow');
    expect(classifySlowStep(90_000, 59_999)).toBe('slow');
  });
  it('signale un moteur sans réponse après une minute de silence', () => {
    expect(classifySlowStep(70_000, 60_000)).toBe('stalled');
  });
  it('choisit le bon texte', () => {
    expect(slowStepMessage('slow')).toBe(SLOW_STEP_MESSAGE);
    expect(slowStepMessage('stalled')).toBe(STALLED_STEP_MESSAGE);
  });
});
