import { expect, it } from 'vitest';
import { SETTINGS_PAGES } from './catalogue';
import { groupKey } from './foldedGroups';
import raw from './groupHelp.json';

it('chaque catégorie de réglages a son texte, et aucun texte n’est orphelin', () => {
  const keys = SETTINGS_PAGES.flatMap((page) => page.groups.map((group) => groupKey(page.title, group.title)));
  expect(Object.keys(raw).sort()).toEqual([...keys].sort());
  expect(Object.values(raw).filter((text) => !text.trim())).toEqual([]);
});
