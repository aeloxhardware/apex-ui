import { describe, expect, it } from 'vitest';
import { iconStateOf } from './iconStates';

describe('iconStateOf', () => {
  it('distingue un projet à enregistrer d’un projet à jour', () => {
    expect(iconStateOf('b.enreg', { off: null })).toBe(1);
    expect(iconStateOf('b.enreg', { off: 'Le projet n’a pas changé.' })).toBe(0);
  });

  it('montre le son coupé, l’objet exclu et la vue qui tourne', () => {
    expect(iconStateOf('b.sons', { active: true })).toBe(0);
    expect(iconStateOf('b.sons', { active: false })).toBe(1);
    expect(iconStateOf('l.imprimable', { active: false })).toBe(1);
    expect(iconStateOf('w.orbite', { active: true })).toBe(1);
  });

  it('laisse au repos une icône sans état', () => {
    expect(iconStateOf('ed.copier', undefined)).toBe(0);
  });
});
