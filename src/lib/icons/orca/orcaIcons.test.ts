import { describe, expect, it } from 'vitest';
import catalogue from '@/shell/fidele/catalogue.json';
import { orcaIconSrc } from './orcaIcons';

const TOOLBAR = ['t.ajout', 't.place', 't.transfo', 't.pieces', 't.peindre'] as const;

const toolbarIds = () => TOOLBAR.flatMap((zone) => (catalogue.zones as Record<string, string[]>)[zone] ?? []);

describe('orcaIconSrc', () => {
  it('couvre toute la barre d’outils', () => {
    const missing = toolbarIds().filter((id) => !orcaIconSrc(id, false));
    expect(missing).toEqual([]);
  });

  it('dessine les touches de plaque sans le fond des boutons d’Orca', () => {
    for (const id of (catalogue.zones as Record<string, string[]>)['p.plaque'] ?? []) {
      const src = decodeURIComponent(orcaIconSrc(id, false) ?? '');
      expect(src).toContain('<svg');
      expect(src).not.toMatch(/#(54545a|545454)/i);
    }
  });

  it('montre le cadenas fermé quand la plaque est verrouillée', () => {
    expect(orcaIconSrc('pq.verr', false, true)).not.toBe(orcaIconSrc('pq.verr', false));
  });

  it('n’affiche jamais le vert d’Orca', () => {
    for (const id of toolbarIds()) {
      expect(decodeURIComponent(orcaIconSrc(id, false) ?? '')).not.toMatch(/#009688/i);
    }
  });

  it('remplace les deux couleurs d’Orca en version colorée', () => {
    for (const id of toolbarIds()) {
      const src = orcaIconSrc(id, true);
      if (src) expect(decodeURIComponent(src)).not.toMatch(/#(009688|b6b6b6|2b3436)/i);
    }
  });
});
