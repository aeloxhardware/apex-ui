import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { APEX_CURSORS, cursorName, cursorSvg, cursorValue } from './apexCursors.mjs';
import postcssApexCursors from './postcssApexCursors.mjs';

const run = (css) => postcss([postcssApexCursors()]).process(css, { from: undefined }).css;

describe('jeu de curseurs', () => {
  it.each(Object.keys(APEX_CURSORS))('%s : point visé dans la grille, curseur du système en secours', (name) => {
    const [x, y] = APEX_CURSORS[name].hotspot;
    expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
    expect(Math.max(x, y)).toBeLessThan(32);
    expect(cursorValue(name).endsWith(` ${x} ${y}, ${name}`)).toBe(true);
    expect(cursorSvg(name)).not.toMatch(/NaN|undefined/);
  });

  it.each(Object.keys(APEX_CURSORS))('%s : silhouette d’un seul tenant, aucun trait sombre par-dessus le clair', (name) => {
    const svg = cursorSvg(name);
    expect(svg.lastIndexOf('#14171d')).toBeLessThan(svg.indexOf('#f4f6fa'));
  });

  it.each(['text', 'crosshair'])('%s : bords posés sur les pixels, donc nets en petit', (name) => {
    const coordinates = APEX_CURSORS[name].parts.flatMap(({ d }) => d.match(/[\d.]+/g).map(Number));
    expect(coordinates.every(Number.isInteger)).toBe(true);
  });

  it('garde la même paume pour les trois mains : elle s’ouvre et se referme sur place', () => {
    const [pointer, grab, grabbing] = ['pointer', 'grab', 'grabbing'].map((name) => APEX_CURSORS[name].parts.at(-1).d);
    expect([grab, grabbing]).toEqual([pointer, pointer]);
  });

  it('couvre tous les curseurs demandés par les feuilles de style et le code', () => {
    const src = path.resolve(import.meta.dirname, '../../src');
    const used = new Set();
    for (const file of readdirSync(src, { recursive: true })) {
      if (!/\.(scss|css|tsx?)$/.test(file)) continue;
      const text = readFileSync(path.join(src, file), 'utf8');
      for (const [, key] of text.matchAll(/\bcursor: ?['"]?(?!string)([a-z-]+)/g)) used.add(key);
    }
    expect(used.size).toBeGreaterThan(5);
    expect([...used].filter((key) => key !== 'none' && !cursorName(key))).toEqual([]);
  });
});

describe('réécriture des feuilles de style', () => {
  it('remplace un mot-clé en gardant sa priorité', () => {
    expect(run('a{cursor:pointer !important}')).toBe('a{cursor:var(--apex-cursor-pointer, pointer) !important}');
    expect(run('a{cursor:w-resize}')).toBe('a{cursor:var(--apex-cursor-ew-resize, ew-resize)}');
  });

  it('laisse `none` et `inherit` intacts', () => {
    expect(run('a{cursor:none}b{cursor:inherit}')).toBe('a{cursor:none}b{cursor:inherit}');
  });

  it('développe @apex-cursors, styles en ligne compris', () => {
    const css = run('@apex-cursors;');
    expect(css).toContain('--apex-cursor-default: url("data:image/svg+xml,');
    expect(css).toContain("[style*='cursor: grab;'] { cursor: var(--apex-cursor-grab, grab) !important; }");
    expect(css).not.toContain('@apex-cursors');
  });
});
