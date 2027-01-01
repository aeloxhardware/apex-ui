import { describe, expect, it } from 'vitest';
import { FUNCTIONS, SETTINGS_PAGES } from './catalogue';
import { quickSearch } from './quickSearch';

const run = () => undefined;

describe('accès rapide', () => {
  it('trouve une commande sans ses accents, et le nom avant l’aide', () => {
    const actions = { 't.orienter': { run }, 'c.plaque': { run } };
    expect(quickSearch('ORIENTER auto', actions, 'all')[0]).toMatchObject({ kind: 'command', id: 't.orienter' });
    expect(quickSearch('cadre', actions, 'all')[0]?.id).toBe('c.plaque');
  });

  it('ne propose ni commande indisponible, ni commande sans effet, ni doublon', () => {
    const same = Object.entries(FUNCTIONS).filter(([, fn]) => fn.name === FUNCTIONS['t.orienter']?.name);
    const actions = Object.fromEntries([...same.map(([id]) => [id, { run }]), ['c.plaque', { run, off: 'non' }], ['c.face', {}]]);
    const commands = quickSearch('', actions, 'all').filter((entry) => entry.kind === 'command');
    expect(commands).toHaveLength(1);
  });

  it('un réglage trouvé porte la page qui le contient', () => {
    const [first] = quickSearch('hauteur de couche', {}, 'settings');
    expect(first?.kind).toBe('setting');
    const page = first?.kind === 'setting' ? SETTINGS_PAGES[first.page] : undefined;
    expect(page?.groups.some((group) => group.settings.includes(first?.id ?? ''))).toBe(true);
  });

  it('rend une liste vide si rien ne répond', () => {
    expect(quickSearch('zzzz', {}, 'all')).toEqual([]);
  });
});
