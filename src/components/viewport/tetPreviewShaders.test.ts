import { describe, expect, it } from 'vitest';
import { TET_PREVIEW_ATTRIBUTES, TET_PREVIEW_FRAGMENT, TET_PREVIEW_VERTEX } from './tetPreviewShaders';
import { HEAT_FIELD_ATTRIBUTES, HEAT_FIELD_FRAGMENT, HEAT_FIELD_VERTEX } from './heatFieldShaders';

// Mots réservés de GLSL ES 3.00 (qualificatifs et réserves) qu'un nom d'attribut ou de variable pourrait reprendre.
// Bogue corrigé : l'attribut s'appelait « centroid », le shader ne compilait pas sous WebGL2 et le maillage
// tétraédrique n'apparaissait pas (les modèles, eux, étaient masqués).
const RESERVED = [
  'centroid',
  'sample',
  'patch',
  'smooth',
  'flat',
  'layout',
  'invariant',
  'filter',
  'input',
  'output',
  'common',
  'partition',
  'active',
  'superp',
];

const identifiers = (src: string) => src.match(/\b[A-Za-z_]\w*\b/g) ?? [];

describe('shaders du maillage tétraédrique', () => {
  it("n'utilisent aucun mot réservé de GLSL ES 3.00", () => {
    const used = new Set([...identifiers(TET_PREVIEW_VERTEX), ...identifiers(TET_PREVIEW_FRAGMENT), ...TET_PREVIEW_ATTRIBUTES]);
    expect(RESERVED.filter((word) => used.has(word))).toEqual([]);
  });

  it('font disparaître les tétraèdres dans un ordre aléatoire, sans dépendre de leur position en X', () => {
    expect(TET_PREVIEW_VERTEX).not.toMatch(/rel\.x/);
    expect(TET_PREVIEW_VERTEX).toMatch(/float gone = step\(8\.6 \+ orderGone \* 10\.8, t\);/);
  });

  it('déclarent chaque attribut annoncé au matériau', () => {
    for (const name of TET_PREVIEW_ATTRIBUTES) expect(TET_PREVIEW_VERTEX).toMatch(new RegExp(`attribute \\w+ ${name};`));
  });
});

describe('shader de la diffusion de la chaleur', () => {
  const programs: [string, string, string[]][] = [[HEAT_FIELD_VERTEX, HEAT_FIELD_FRAGMENT, HEAT_FIELD_ATTRIBUTES]];
  it("n'utilisent aucun mot réservé de GLSL ES 3.00 et déclarent leurs attributs", () => {
    for (const [vertex, fragment, attributes] of programs) {
      const used = new Set([...identifiers(vertex), ...identifiers(fragment), ...attributes]);
      expect(RESERVED.filter((word) => used.has(word))).toEqual([]);
      for (const name of attributes) expect(vertex).toMatch(new RegExp(`attribute \\w+ ${name};`));
    }
  });
});
