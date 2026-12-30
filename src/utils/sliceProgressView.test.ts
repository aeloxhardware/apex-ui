import { describe, expect, it } from 'vitest';
import { panelText, sliceStepStatuses, stepMarkTooltip, stepPercent, stepTitle } from './sliceProgressView';

const steps = [
  { slug: 'a', label: 'A' },
  { slug: 'b', label: 'B' },
  { slug: 'c', label: 'C' },
];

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

describe('panelText en échec', () => {
  const failed = { phase: 'failed' as const, stepIndex: 1, stepStarted: true, fraction: 0.4, message: 'Cause.' };
  const engineSteps = [
    { slug: 'import', label: 'Import' },
    { slug: 'field', label: 'Calcul du champ de couches' },
  ];

  it("nomme l'étape en échec et garde la cause du moteur", () => {
    expect(panelText({ ...failed, steps: engineSteps })).toEqual({
      label: 'Échec du calcul du champ de couches.',
      detail: 'Cause.',
      percent: 0,
    });
  });
  it('nomme aussi une étape inconnue', () => {
    expect(panelText({ ...failed, steps }).label).toBe('Échec de l’étape « B ».');
  });
  it("sans étape annoncée par le moteur, c'est le démarrage qui a échoué", () => {
    expect(panelText({ ...failed, stepStarted: false, stepIndex: 0, steps: engineSteps }).label).toBe('Échec du démarrage du tranchage.');
    expect(panelText({ ...failed, stepStarted: false, stepIndex: 0, steps: [] }).label).toBe('Échec du démarrage du tranchage.');
  });
  it("une annulation n'est pas un échec", () => {
    expect(panelText({ ...failed, phase: 'cancelled', steps: engineSteps })).toEqual({ label: 'Cause.', detail: null, percent: 0 });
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

describe('stepMarkTooltip', () => {
  const statuses = ['done', 'running', 'pending', 'pending'] as const;
  it("donne le nom et l'état de chaque marque", () => {
    expect(stepMarkTooltip('A', [...statuses], 0)).toBe('A : Complétée.');
    expect(stepMarkTooltip('B', [...statuses], 1)).toBe('B : En cours.');
    expect(stepMarkTooltip('C', [...statuses], 2)).toBe('C : Prochaine dans la liste.');
    expect(stepMarkTooltip('D', [...statuses], 3)).toBe('D : À venir.');
  });
  it("sans étape en cours, rien n'est « prochaine »", () => {
    expect(stepMarkTooltip('B', ['done', 'error', 'pending'], 1)).toBe('B : En erreur.');
    expect(stepMarkTooltip('C', ['done', 'error', 'pending'], 2)).toBe('C : À venir.');
  });
});
