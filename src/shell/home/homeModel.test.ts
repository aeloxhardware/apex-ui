import { describe, expect, it } from 'vitest';
import type { RecentProject } from '@/components/useRecentProjects';
import { backgroundShift, creditsLayout, friezeKey, projectDate, renamedIn, shownProject, STAGE_MIN_WIDTH, toggled } from './homeModel';

const project = (name: string): RecentProject => ({ name, path: `C:/${name}`, modified: 0, thumbnail: null });
const LIST = ['a', 'b', 'c'].map(project);

describe('projet montré au centre', () => {
  it('est le plus récent tant que rien n’est choisi, et rien sans projet', () => {
    expect(shownProject(LIST, null)?.name).toBe('a');
    expect(shownProject([], null)).toBeNull();
    expect(shownProject([], { path: 'C:/a', index: 0 })).toBeNull();
  });

  it('suit le projet choisi quand la liste change d’ordre', () => {
    expect(shownProject([project('neuf'), ...LIST], { path: 'C:/b', index: 1 })?.name).toBe('b');
  });

  it('passe au voisin quand le projet choisi disparaît', () => {
    expect(shownProject([project('a'), project('c')], { path: 'C:/b', index: 1 })?.name).toBe('c');
    expect(shownProject([project('a'), project('b')], { path: 'C:/c', index: 2 })?.name).toBe('b');
  });
});

describe('panneau « Merci à eux »', () => {
  it('se replie quand le projet n’aurait plus sa place', () => {
    expect(creditsLayout(1440, 336, null)).toEqual({ open: true, reserved: 278 });
    expect(creditsLayout(1280, 310, null)).toEqual({ open: true, reserved: 278 });
    expect(creditsLayout(1024, 310, null)).toEqual({ open: false, reserved: 0 });
    expect(creditsLayout(336 + 278 + STAGE_MIN_WIDTH - 1, 336, null).open).toBe(false);
  });

  it('suit le bouton de repli ; déplié dans une fenêtre étroite, il passe par-dessus', () => {
    expect(creditsLayout(1440, 336, false)).toEqual({ open: false, reserved: 0 });
    expect(creditsLayout(1024, 310, true)).toEqual({ open: true, reserved: 0 });
  });
});

describe('clavier de la frise', () => {
  it('se déplace sans sortir de la liste', () => {
    expect(friezeKey('ArrowRight', 'frieze', 0, 3)).toEqual({ type: 'choose', index: 1 });
    expect(friezeKey('ArrowRight', 'elsewhere', 2, 3)).toEqual({ type: 'choose', index: 2 });
    expect(friezeKey('ArrowLeft', 'frieze', 0, 3)).toEqual({ type: 'choose', index: 0 });
    expect(friezeKey('End', 'frieze', 0, 3)).toEqual({ type: 'choose', index: 2 });
    expect(friezeKey('Home', 'frieze', 2, 3)).toEqual({ type: 'choose', index: 0 });
  });

  it('laisse Entrée et Espace aux autres boutons, et Espace à la case qui a le focus', () => {
    expect(friezeKey('Enter', 'frieze', 0, 3)).toEqual({ type: 'open' });
    expect(friezeKey('Enter', 'elsewhere', 0, 3)).toBeNull();
    expect(friezeKey(' ', 'frieze', 0, 3)).toEqual({ type: 'toggle' });
    expect(friezeKey(' ', 'checkbox', 0, 3)).toBeNull();
    expect(friezeKey(' ', 'elsewhere', 0, 3)).toBeNull();
  });

  it('ne fait rien sans projet, ni pour une autre touche', () => {
    expect(friezeKey('ArrowRight', 'frieze', 0, 0)).toBeNull();
    expect(friezeKey('a', 'frieze', 0, 3)).toBeNull();
  });
});

describe('cases cochées', () => {
  it('bascule un projet sans modifier l’ensemble d’origine', () => {
    const before = new Set(['C:/a']);
    expect([...toggled(before, 'C:/b')]).toEqual(['C:/a', 'C:/b']);
    expect([...toggled(before, 'C:/a')]).toEqual([]);
    expect([...before]).toEqual(['C:/a']);
  });

  it('suit un projet renommé', () => {
    expect([...renamedIn(new Set(['C:/a', 'C:/b']), 'C:/a', 'C:/z')]).toEqual(['C:/z', 'C:/b']);
  });
});

it('centre le fond sur la place du projet', () => {
  expect(backgroundShift({ top: 78, bottom: 212, left: 336, right: 278 })).toEqual({ x: 29, y: -67 });
});

it('écrit la date comme avant : jour, mois abrégé, année', () => {
  expect(projectDate(new Date(2026, 11, 28).getTime())).toBe('28 déc. 2026');
});
