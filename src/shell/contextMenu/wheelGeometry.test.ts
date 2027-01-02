import { describe, expect, it } from 'vitest';
import { labelAt, panelPlace, sectorAt, sectorPath, WHEEL, wheelCentre } from './wheelGeometry';

const VIEW = { width: 1400, height: 900 };

describe('roue', () => {
  it('chaque nom est dans son secteur, quel que soit leur nombre', () => {
    for (const count of [3, 5, 7, 9]) {
      for (let i = 0; i < count; i++) expect(sectorAt(labelAt(i, count), count), `${i}/${count}`).toBe(i);
    }
  });

  it('commence en haut et tourne comme une montre', () => {
    const mid = (WHEEL.inner + WHEEL.outer) / 2;
    expect(sectorAt({ x: 0, y: -mid }, 4)).toBe(0);
    expect(sectorAt({ x: mid, y: 0 }, 4)).toBe(1);
    expect(sectorAt({ x: 0, y: mid }, 4)).toBe(2);
    expect(sectorAt({ x: -mid, y: 0 }, 4)).toBe(3);
  });

  it('le centre et l’extérieur ne choisissent aucun secteur', () => {
    expect(sectorAt({ x: 3, y: 2 }, 6)).toBe('center');
    expect(sectorAt({ x: WHEEL.outer + 1, y: 0 }, 6)).toBe('outside');
  });

  it('reste entière dans la fenêtre', () => {
    expect(wheelCentre({ x: 700, y: 450 }, VIEW)).toEqual({ x: 700, y: 450 });
    const corner = wheelCentre({ x: 0, y: 900 }, VIEW);
    expect(corner.x).toBeGreaterThan(WHEEL.outer);
    expect(corner.y).toBeLessThan(VIEW.height - WHEEL.outer);
  });

  it('pose la liste du côté du secteur, de l’autre si elle n’y tient pas, sans sortir de la fenêtre', () => {
    const size = { width: 320, height: 400 };
    expect(panelPlace({ x: 700, y: 450 }, 1, 4, size, VIEW).x).toBeGreaterThan(700 + WHEEL.outer);
    expect(panelPlace({ x: 700, y: 450 }, 3, 4, size, VIEW).x + size.width).toBeLessThan(700 - WHEEL.outer);
    expect(panelPlace({ x: 1200, y: 450 }, 1, 4, size, VIEW).x + size.width).toBeLessThan(1200 - WHEEL.outer);
    const narrow = panelPlace({ x: 400, y: 700 }, 2, 4, size, { width: 800, height: 900 });
    expect(narrow.x + size.width).toBeLessThanOrEqual(800);
    expect(narrow.y + size.height).toBeLessThanOrEqual(900);
  });

  it('trace des secteurs fermés, sans coordonnée invalide', () => {
    for (let i = 0; i < 5; i++) expect(sectorPath(i, 5)).toMatch(/^M[-\d. LA]+Z$/);
  });
});
