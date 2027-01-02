import { describe, expect, it } from 'vitest';
import { roomBelow, SIDE_MENU_GAP } from './sideMenuRoom';

const lane = { left: 344, right: 964, height: 900 };
const help = { left: 0, right: 1600, top: 872, bottom: 900 };
const assistant = { left: 348, right: 444, top: 764, bottom: 860 };

describe('place du menu posé à côté d’un panneau', () => {
  it('s’arrête au-dessus de la barre d’aide', () => {
    expect(roomBelow([help], lane)).toBe(28 + SIDE_MENU_GAP);
  });
  it('s’arrête au-dessus de l’Assistant quand il est sur son chemin', () => {
    expect(roomBelow([help, assistant], lane)).toBe(136 + SIDE_MENU_GAP);
  });
  it('ignore un Assistant posé ailleurs', () => {
    expect(roomBelow([help, { ...assistant, left: 88, right: 184 }], lane)).toBe(28 + SIDE_MENU_GAP);
  });
});
