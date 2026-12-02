import { describe, expect, it } from 'vitest';
import { TET_PREVIEW_ATTRIBUTES, TET_PREVIEW_FRAGMENT, TET_PREVIEW_VERTEX } from './tetPreviewShaders';

// Mots réservés de GLSL ES 3.00 (qualificatifs et réserves) qu'un nom d'attribut ou de variable pourrait reprendre.
// Bogue corrigé : l'attribut s'appelait « centroid », le shader ne compilait pas sous WebGL2 et le maillage
// tétraédrique n'apparaissait pas (les modèles, eux, étaient masqués).
const RESERVED = ['centroid', 'sample', 'patch', 'smooth', 'flat', 'layout', 'invariant', 'filter', 'input', 'output', 'common', 'partition', 'active', 'superp'];

const identifiers = (src: string) => src.match(/\b[A-Za-z_]\w*\b/g) ?? [];

describe('shaders du maillage tétraédrique', () => {
  it("n'utilisent aucun mot réservé de GLSL ES 3.00", () => {
    const used = new Set([...identifiers(TET_PREVIEW_VERTEX), ...identifiers(TET_PREVIEW_FRAGMENT), ...TET_PREVIEW_ATTRIBUTES]);
    expect(RESERVED.filter((word) => used.has(word))).toEqual([]);
  });

  it('déclarent chaque attribut annoncé au matériau', () => {
    for (const name of TET_PREVIEW_ATTRIBUTES) expect(TET_PREVIEW_VERTEX).toMatch(new RegExp(`attribute \\w+ ${name};`));
  });
});
