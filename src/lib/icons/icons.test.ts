import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ACCENT_ZONES } from './accentZones';
import { createApexIcon } from './ApexIcon';
import { GLYPHS, type ApexGlyphName } from './glyphs';
import { iconSvg, inlineIcon } from './iconFiles';
import * as icons from './index';

const names = Object.keys(GLYPHS) as ApexGlyphName[];
const drawn = Object.keys(import.meta.glob('./apex/*.svg')).map((path) => path.slice(2, -4));

describe('jeu d’icônes Apex', () => {
  it('chaque nom a son dessin et un seul export', () => {
    expect(names.filter((name) => !iconSvg(GLYPHS[name]))).toEqual([]);
    const exported = Object.values(icons).map((icon) => icon.displayName);
    expect([...exported].sort()).toEqual(names.map((name) => `ApexIcon(${name})`).sort());
  });

  it('les dessins d’Apex suivent la charte : grille 32, trait fin, deux couleurs', () => {
    for (const file of drawn.filter((name) => !name.startsWith('apex/cube-'))) {
      const svg = iconSvg(file) ?? '';
      expect(svg, file).toContain('viewBox="0 0 32 32"');
      expect(svg, file).toContain('stroke-width="1.2"');
      const colours = new Set((svg.replace(/<mask.*?<\/mask>/s, '').match(/#[0-9a-f]{3,8}\b(?=")/gi) ?? []).map((c) => c.toLowerCase()));
      expect(
        [...colours].filter((c) => c !== '#b6b6b6' && c !== '#009688'),
        file,
      ).toEqual([]);
    }
  });

  it('ajoute l’accent aux icônes grises d’Orca, sans toucher au dessin', () => {
    for (const file of Object.keys(ACCENT_ZONES)) expect(iconSvg(file), file).toContain('#009688');
  });

  it('suit la couleur du texte, avec l’orange d’Apex pour l’accent', () => {
    const html = renderToStaticMarkup(createElement(createApexIcon('space-prepare'), { size: 16, className: 'extra' }));
    expect(html).toContain('width="16"');
    expect(html).toContain('class="apex-icon-space-prepare extra"');
    expect(html).toContain('currentColor');
    expect(html).toContain('var(--apex-highlight, #f59e0b)');
    for (const name of names) expect(inlineIcon(GLYPHS[name]).body, name).not.toMatch(/#009688/i);
  });

  it('peint les arêtes du cube dans la couleur de mise en valeur, par-dessus ses faces', () => {
    expect(inlineIcon(GLYPHS['box-edges']).body).toMatch(/fill="currentColor".*stroke="var\(--apex-highlight/);
    expect(inlineIcon(GLYPHS['box-solid']).body).not.toContain('--apex-highlight');
  });
});
