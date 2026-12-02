import { describe, expect, it } from 'vitest';
import { assistantHeight, assistantMaxHeight, SLICING_BOX_GAP } from './assistantLayout';

describe('assistantMaxHeight', () => {
  it('sans boîte de tranchage, aucune limite', () => {
    expect(assistantMaxHeight(900, 12, null)).toBe(Number.POSITIVE_INFINITY);
  });

  it('avec la boîte, il reste la place entre son bas et le bas de l’écran, moins l’espace et la marge', () => {
    expect(assistantMaxHeight(900, 12, 600)).toBe(900 - 12 - 600 - SLICING_BOX_GAP);
  });

  it('une boîte qui descend jusqu’en bas ne donne jamais une place négative', () => {
    expect(assistantMaxHeight(500, 12, 900)).toBe(0);
  });
});

describe('assistantHeight', () => {
  it('garde la hauteur voulue quand elle tient', () => {
    expect(assistantHeight(216, 95, 400)).toBe(216);
  });

  it('se réduit pour ne pas recouvrir la boîte', () => {
    expect(assistantHeight(216, 95, 150)).toBe(150);
  });

  it('ne descend jamais sous la hauteur du cercle', () => {
    expect(assistantHeight(216, 95, 20)).toBe(95);
    expect(assistantHeight(95, 95, 0)).toBe(95);
  });
});
