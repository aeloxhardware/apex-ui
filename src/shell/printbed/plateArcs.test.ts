import { describe, expect, it } from 'vitest';
import type { FlatPlateLook } from '@/utils/plateLook';
import { zoneOf } from '../fidele/catalogue';
import { printbedPlate } from './plateArcs';

const BASE: FlatPlateLook = { kind: 'flat', margins: { left: 0, top: 0, right: 0, bottom: 0 }, front: [], side: [], tags: [] };
const ids = (look: FlatPlateLook) => (look.arcs ?? []).flatMap((arc) => arc.keys.map((key) => key.id));

describe('plateau Apex Printbed', () => {
  it('pose tous les outils de préparation autour du plateau, chacun une fois', () => {
    const zones = ['p.plaque', 't.transfo', 't.place', 't.ajout', 't.pieces', 't.peindre'].flatMap(zoneOf);
    expect([...ids(printbedPlate(BASE, 'box', {}))].sort()).toEqual([...zones].sort());
  });

  it('ne garde que la plaque en Prévisualisation, à côté du panneau d’analyse', () => {
    const look = printbedPlate(BASE, 'layers', {});
    expect(ids(look)).toEqual(zoneOf('p.plaque'));
    expect(look.margins.right).toBeGreaterThan(200);
  });

  it('allume la touche de l’outil en cours', () => {
    const look = printbedPlate(BASE, 'box', { 't.deplacer': { run: () => undefined, active: true } });
    const move = (look.arcs ?? []).flatMap((arc) => arc.keys).find((key) => key.id === 't.deplacer');
    expect(move?.active).toBe(true);
  });
});
