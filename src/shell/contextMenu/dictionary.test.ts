import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FUNCTIONS } from '../fidele/catalogue';
import { iconNameOf } from '../fidele/iconNames';
import { iconSvg } from '@/lib/icons/iconFiles';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { APPEARANCE, familiesOf, MENU_TARGETS, targetOf, type MenuFamily, type MenuGroup } from './dictionary';
import { cascadeOf, modelFinder, searchOf, tabsOf } from './layouts';

const idsOf = (groups: readonly MenuGroup[]) => groups.flatMap((group) => group.items);
const allOf = (families: readonly MenuFamily[]) => families.flatMap((family) => idsOf(family.groups));
const sorted = (ids: readonly string[]) => [...ids].sort();

/** Commandes atteignables dans chaque présentation du menu. */
const REACHED: Record<string, (families: readonly MenuFamily[]) => string[]> = {
  cascade: (families) =>
    cascadeOf(families).flatMap((row) => {
      if (row.kind === 'rule') return [];
      return row.kind === 'item' ? [row.id] : idsOf(row.groups);
    }),
  'deux volets et roue': (families) => allOf(tabsOf(families)),
  recherche: (families) => allOf(searchOf(families, '')),
};

describe('dictionnaire du menu contextuel', () => {
  for (const target of MENU_TARGETS) {
    for (const [layout, reached] of Object.entries(REACHED)) {
      it(`${target} : ${layout} montre toutes les commandes, une fois chacune`, () => {
        expect(sorted(reached(familiesOf(target)))).toEqual(sorted(allOf(familiesOf(target))));
      });
    }

    it(`${target} : chaque commande est dans le catalogue, a une icône et n’est placée qu’une fois`, () => {
      const ids = allOf(familiesOf(target));
      expect(ids.filter((id) => !FUNCTIONS[id])).toEqual([]);
      expect(ids.filter((id) => !iconNameOf(id) && !orcaIconSrc(id, false))).toEqual([]);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    });
  }

  it('une commande ajoutée à un groupe, même sans place, apparaît partout', () => {
    const extra: MenuFamily = {
      id: 'neuf',
      name: 'Neuf',
      icon: '',
      groups: [{ items: ['v.4k'] }, { items: ['v.focus'], submenu: 'Plus' }],
    };
    const families = [...familiesOf('object'), extra];
    for (const reached of Object.values(REACHED)) expect(reached(families)).toEqual(expect.arrayContaining(['v.4k', 'v.focus']));
  });

  it('chaque famille a une icône et un identifiant à elle', () => {
    for (const target of MENU_TARGETS) {
      const families = tabsOf(familiesOf(target));
      expect(new Set(families.map((family) => family.id)).size).toBe(families.length);
      for (const { icon } of families) expect(iconSvg(icon.replace(/^o:/, '').replace(/^e:/, 'etats/')), icon).toBeDefined();
      expect(families.at(-1)).toBe(APPEARANCE);
    }
  });

  it('les menus ne nomment aucune commande eux-mêmes', () => {
    const dir = new URL('.', import.meta.url);
    const known = new Set(Object.keys(FUNCTIONS));
    // `modelActions.ts` donne leur effet aux deux commandes qui portent sur le modèle cliqué : ce n'est pas un menu.
    const own = fs.readdirSync(dir).filter((file) => /\.tsx?$/.test(file) && !/^dictionary|^modelActions|\.test\./.test(file));
    for (const file of own) {
      const quoted = fs.readFileSync(new URL(file, dir), 'utf8').match(/'[a-z]{1,2}\.[a-z0-9]+'/gi) ?? [];
      expect(
        quoted.filter((id) => known.has(id.slice(1, -1))),
        file,
      ).toEqual([]);
    }
  });
});

describe('rangement', () => {
  it('la cascade sépare les dizaines et réunit les groupes d’un même sous-menu', () => {
    const rows = cascadeOf([
      {
        id: 'a',
        name: 'A',
        icon: 'a',
        groups: [
          { items: ['1'], order: 1 },
          { items: ['2'], submenu: 'S', order: 12 },
        ],
      },
      {
        id: 'b',
        name: 'B',
        icon: 'b',
        groups: [
          { items: ['3'], submenu: 'S', order: 12 },
          { items: ['4'], order: 2 },
        ],
      },
    ]);
    expect(rows.map((row) => (row.kind === 'item' ? row.id : row.kind))).toEqual(['1', '4', 'rule', 'submenu']);
    expect(rows.at(-1)).toMatchObject({ name: 'S', icon: 'a', groups: [{ items: ['2'] }, { items: ['3'] }] });
  });

  it('la recherche ignore les accents et lit aussi le nom du groupe', () => {
    const ids = allOf(searchOf(familiesOf('object'), 'symetrie x'));
    expect(ids).toContain('mc.mirx');
    expect(ids).not.toContain('ed.suppr');
  });

  it('la recherche trouve un modèle pratique par son titre', () => {
    expect(allOf(searchOf(familiesOf('empty'), 'crateres'))).toEqual(['mc.pratiques']);
    expect(modelFinder('crateres')('Cratères')).toBe(true);
    expect(modelFinder('crateres')('Picots')).toBe(false);
    expect(modelFinder('modeles pratiques')('Picots')).toBe(true);
    expect(searchOf(familiesOf('empty'), 'introuvable')).toEqual([]);
  });

  it('le menu suit l’espace ; l’Accueil et Paramètres n’en ont pas', () => {
    expect(targetOf('preparation', 'plate')).toBe('plate');
    expect(targetOf('preview', 'object')).toBe('preview');
    expect(targetOf('home', 'empty')).toBeNull();
  });
});
