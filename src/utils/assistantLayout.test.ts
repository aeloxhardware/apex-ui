import { describe, expect, it } from 'vitest';
import { assistantHeight, assistantMaxHeight, assistantPlacement, SLICING_BOX_GAP } from './assistantLayout';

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

describe('assistantPlacement', () => {
  const spot = { side: 'right', width: 448, height: 216, bottom: 12, margin: 12 } as const;
  const box = { bottom: 820, left: 1520, viewport: 900, screenWidth: 1920 };

  it('quand la boîte est en bas à droite, se range à sa gauche sans se réduire', () => {
    expect(assistantPlacement(box, spot)).toEqual({ offset: 400 + SLICING_BOX_GAP, maxHeight: Number.POSITIVE_INFINITY });
  });

  it('reste au coin quand il tient sous la boîte, ou sans boîte', () => {
    expect(assistantPlacement({ ...box, bottom: 300 }, spot).offset).toBe(12);
    expect(assistantPlacement({ ...box, bottom: null }, spot).offset).toBe(12);
  });

  it('au coin gauche, la boîte de droite ne le réduit pas', () => {
    expect(assistantPlacement(box, { ...spot, side: 'left' })).toEqual({ offset: 12, maxHeight: Number.POSITIVE_INFINITY });
  });

  it('fenêtre trop étroite pour les deux : se réduit, faute de mieux', () => {
    const narrow = { ...box, left: 400, screenWidth: 800 };
    expect(assistantPlacement(narrow, spot)).toEqual({ offset: 12, maxHeight: 900 - 12 - 820 - SLICING_BOX_GAP });
  });
});
