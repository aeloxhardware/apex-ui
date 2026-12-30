import { describe, expect, it } from 'vitest';
import { besidePointer } from './besidePointer';

const view = { width: 1000, height: 600 };
const bubble = { width: 300, height: 80 };
const held = { width: 52, height: 94 };

describe('besidePointer', () => {
  it('à droite de ce que tient la souris, centrée en hauteur', () => {
    expect(besidePointer({ x: 400, y: 300 }, bubble, held, view)).toEqual({ left: 442, top: 260 });
  });
  it('à gauche près du bord droit', () => {
    expect(besidePointer({ x: 900, y: 300 }, bubble, held, view)).toEqual({ left: 558, top: 260 });
  });
  it('à gauche si on le demande, sauf si la place manque', () => {
    expect(besidePointer({ x: 500, y: 300 }, bubble, held, view, 'left').left).toBe(158);
    expect(besidePointer({ x: 200, y: 300 }, bubble, held, view, 'left').left).toBe(242);
  });
  it('reste dans la fenêtre en haut, en bas et dans une fenêtre étroite', () => {
    expect(besidePointer({ x: 400, y: 5 }, bubble, held, view).top).toBe(8);
    expect(besidePointer({ x: 400, y: 599 }, bubble, held, view).top).toBe(512);
    expect(besidePointer({ x: 160, y: 300 }, bubble, held, { width: 320, height: 600 }).left).toBe(8);
  });
});
