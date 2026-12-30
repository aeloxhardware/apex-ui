import { describe, expect, it } from 'vitest';
import { around, inFrame, placeBeside, placeOnAnchor } from './menuPlace';

const view = { width: 1000, height: 600 };
const size = { width: 300, height: 400 };

describe('repère des menus', () => {
  it('retranche la barre de titre placée au-dessus de l’interface', () => {
    const button = { left: 42, top: 52, right: 98, bottom: 78 };
    expect(inFrame(button, { left: 0, top: 33 })).toEqual({ left: 42, top: 19, right: 98, bottom: 45 });
  });

  it('entoure le bouton d’une marge', () => {
    expect(around({ left: 42, top: 4, right: 98, bottom: 30 }, 4)).toEqual({ left: 38, top: 0, right: 102, bottom: 34 });
  });
});

describe('placeOnAnchor', () => {
  it('confond le coin haut gauche du menu et celui du bouton', () => {
    const fitted = placeOnAnchor({ left: 40, top: 4, right: 100, bottom: 30 }, size, view);
    expect(fitted).toMatchObject({ left: 40, top: 4, up: false });
    expect(fitted.from).toEqual([0, 240, 374, 0]);
  });

  it('part vers la gauche quand le bouton est au bord droit', () => {
    const fitted = placeOnAnchor({ left: 950, top: 40, right: 990, bottom: 70 }, size, view);
    expect(fitted.left).toBe(690);
    expect(fitted.from[3]).toBe(260);
  });

  it('monte depuis un bouton du bas de la fenêtre', () => {
    const fitted = placeOnAnchor({ left: 40, top: 560, right: 100, bottom: 590 }, size, view);
    expect(fitted).toMatchObject({ top: 190, up: true });
    expect(fitted.from).toEqual([370, 240, 0, 0]);
  });

  it('borne la hauteur à la place disponible', () => {
    const fitted = placeOnAnchor({ left: 40, top: 300, right: 100, bottom: 330 }, { width: 300, height: 900 }, view);
    expect(fitted).toMatchObject({ up: true, maxHeight: 322, top: 8 });
  });
});

describe('placeBeside', () => {
  it('ouvre à droite de l’entrée, depuis son bord', () => {
    const fitted = placeBeside({ left: 10, top: 100, right: 200, bottom: 126 }, size, view);
    expect(fitted).toMatchObject({ left: 204, top: 94 });
    expect(fitted.from).toEqual([6, 300, 368, 0]);
  });

  it('passe à gauche quand la place manque', () => {
    const fitted = placeBeside({ left: 700, top: 500, right: 900, bottom: 526 }, size, view);
    expect(fitted).toMatchObject({ left: 396, top: 192 });
    expect(fitted.from[3]).toBe(300);
  });
});
