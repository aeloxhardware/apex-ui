import { describe, expect, it } from 'vitest';
import { sliceStepStatuses, stepPercent, stepTitle } from './sliceProgressView';

const steps = [{ slug: 'a', label: 'A' }, { slug: 'b', label: 'B' }, { slug: 'c', label: 'C' }];

describe('sliceStepStatuses', () => {
  it('marque faites, en cours et à venir', () => {
    expect(sliceStepStatuses({ phase: 'running', steps, stepIndex: 1 })).toEqual(['done', 'running', 'pending']);
  });
  it('tout est fait une fois terminé', () => {
    expect(sliceStepStatuses({ phase: 'done', steps, stepIndex: 2 })).toEqual(['done', 'done', 'done']);
  });
  it("signale l'étape en échec, pas celle d'une annulation", () => {
    expect(sliceStepStatuses({ phase: 'failed', steps, stepIndex: 1 })).toEqual(['done', 'error', 'pending']);
    expect(sliceStepStatuses({ phase: 'cancelled', steps, stepIndex: 1 })).toEqual(['done', 'pending', 'pending']);
  });
});

describe('stepPercent', () => {
  it('arrondit et borne', () => {
    expect(stepPercent(0.904)).toBe(90);
    expect(stepPercent(-1)).toBe(0);
    expect(stepPercent(3)).toBe(100);
  });
});

describe('stepTitle', () => {
  it('ajoute un point final sans le doubler', () => {
    expect(stepTitle('Détection des surplombs')).toBe('Détection des surplombs.');
    expect(stepTitle('Démarrage du moteur…')).toBe('Démarrage du moteur…');
    expect(stepTitle('Fin. ')).toBe('Fin.');
  });
});
