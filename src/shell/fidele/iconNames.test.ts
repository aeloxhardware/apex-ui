import { describe, expect, it } from 'vitest';
import { iconSvg } from '@/lib/icons/iconFiles';
import { orcaFileSrc, orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { FUNCTIONS, SETTINGS_PAGES } from './catalogue';
import { iconNameOf, PLACED_ICONS, settingsIconOf } from './iconNames';

const placed = [...Object.values(PLACED_ICONS.commands), ...Object.values(PLACED_ICONS.settings)];
const exists = (name: string) => iconSvg(name.replace(/^o:/, '').replace(/^e:/, 'etats/')) !== undefined;

describe('icônes posées', () => {
  it('existent toutes', () => {
    expect(placed.filter((name) => !exists(name))).toEqual([]);
  });

  it('ne nomment que des commandes et groupes du catalogue', () => {
    expect(Object.keys(PLACED_ICONS.commands).filter((id) => !FUNCTIONS[id])).toEqual([]);
    const titles = new Set(SETTINGS_PAGES.flatMap((page) => page.groups.map((group) => group.title)));
    expect(Object.keys(PLACED_ICONS.settings).filter((title) => !titles.has(title))).toEqual([]);
  });

  it('couvrent tous les groupes de réglages', () => {
    const titles = SETTINGS_PAGES.flatMap((page) => page.groups.map((group) => group.title));
    expect(titles.filter((title) => !settingsIconOf(title))).toEqual([]);
  });

  it('ne laissent aucune commande sans icône, sauf les choix en texte', () => {
    const bare = Object.keys(FUNCTIONS).filter((id) => !iconNameOf(id) && !orcaIconSrc(id, false));
    // Portée et niveau de détail : de petits boutons de texte, à la demande de l'utilisateur.
    expect(bare).toEqual(['s.global', 's.objets', 's.nsimple', 's.navance', 's.nexpert', 'y.nsimple', 'y.navance', 'y.nexpert']);
  });

  it('n’affichent ni le vert d’Orca ni ses traits sombres', () => {
    for (const name of placed.filter((n) => n.startsWith('o:'))) {
      expect(decodeURIComponent(orcaFileSrc(name.slice(2)) ?? ''), name).not.toMatch(/#009688|["':](gray|black)\b|#949494/i);
    }
  });
});
