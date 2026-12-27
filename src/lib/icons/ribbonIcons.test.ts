import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RIBBON_ART, type RibbonIconName } from './ribbonArt';
import { RibbonIcon } from './ribbonIcons';

const names = Object.keys(RIBBON_ART) as RibbonIconName[];

describe('icônes du ruban', () => {
  it('chaque icône se dessine sur la grille de 48 avec ses propres couleurs', () => {
    for (const name of names) {
      const html = renderToStaticMarkup(createElement(RibbonIcon, { name }));
      expect(html, name).toContain('viewBox="0 0 48 48"');
      expect(html, name).toContain(`apex-icon-ribbon-${name}`);
      expect(html, name).toMatch(/fill="#[0-9a-f]{6}"/);
      expect(html, name).not.toContain('currentColor');
      expect(html, name).not.toContain('Gradient');
    }
  });

  it('règle la taille et ajoute la classe de l’appelant', () => {
    const html = renderToStaticMarkup(createElement(RibbonIcon, { name: 'move', size: 40, className: 'extra' }));
    expect(html).toContain('width="40"');
    expect(html).toContain('class="apex-icon apex-icon-ribbon-move extra"');
  });

  it('les identifiants de découpe de la texture ne se heurtent à rien d’autre', () => {
    const ids = renderToStaticMarkup(createElement(RibbonIcon, { name: 'texture' })).match(/id="[^"]+"/g) ?? [];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith('id="apex-ribbon-texture-'))).toBe(true);
  });
});
