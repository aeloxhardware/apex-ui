import { describe, expect, it } from 'vitest';
import { ASSISTANT_SMALL_WINDOW, contextTip } from './assistantTooltips';

describe('contextTip', () => {
  it('sous 16 k jetons, ajoute que la carte graphique est peu puissante et le contexte limité', () => {
    expect(contextTip(8192).desc).toContain('Économisez votre contexte ! Votre carte graphique est peu puissante');
    expect(contextTip(ASSISTANT_SMALL_WINDOW - 1).desc).toContain('limité');
  });

  it('à 16 k jetons et au-delà, ou si la fenêtre est inconnue, rien n’est ajouté', () => {
    for (const window of [ASSISTANT_SMALL_WINDOW, 65536, 0]) expect(contextTip(window).desc).not.toContain('peu puissante');
  });

  it('dit toujours que le contexte dépend de la carte graphique', () => {
    for (const window of [0, 8192, 65536]) expect(contextTip(window).desc).toContain('dépend de la qualité de votre carte graphique');
  });
});
