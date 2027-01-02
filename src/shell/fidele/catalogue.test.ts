import { describe, expect, it } from 'vitest';
import { getEngineSetting } from '@/utils/engineSettings';
import { activeCountText, fnOf, FUNCTIONS, pageAtLevel, settingOf, SETTINGS_PAGES } from './catalogue';

const allSettings = SETTINGS_PAGES.flatMap((page) => page.groups.flatMap((group) => group.settings));

describe('catalogue du thème Fidèle', () => {
  it('décrit chaque commande et chaque réglage', () => {
    for (const [id, fn] of Object.entries(FUNCTIONS)) expect(fn.name && fn.help, id).toBeTruthy();
    for (const id of allSettings) expect(settingOf(id)?.name, id).toBeTruthy();
    // Sans texte d'aide dans la source : à rédiger avec l'utilisateur. Ce nombre ne doit que baisser.
    expect(allSettings.filter((id) => !settingOf(id)?.help).length).toBeLessThanOrEqual(11);
  });

  it('relie chaque réglage qui agit à un réglage du moteur, et eux seuls', () => {
    for (const id of allSettings) {
      const setting = settingOf(id);
      const engine = setting?.engine ? getEngineSetting(setting.engine) : undefined;
      expect(engine !== undefined, id).toBe(setting?.state === 'P');
    }
  });

  it('montre plus de réglages à chaque niveau, tous en Expert', () => {
    const count = (level: 'simple' | 'advanced' | 'expert') =>
      SETTINGS_PAGES.map((page) => pageAtLevel(page, level).groups.flatMap((g) => g.settings).length).reduce((a, b) => a + b);
    expect(count('simple')).toBeLessThan(count('advanced'));
    expect(count('advanced')).toBeLessThan(count('expert'));
    expect(count('expert')).toBe(allSettings.length);
  });

  it('dit combien de réglages agissent et pourquoi une commande attend', () => {
    const [quality] = SETTINGS_PAGES;
    expect(quality && activeCountText(quality)).toMatch(/^1 réglage sur \d+ agit aujourd'hui\.$/);
    expect(fnOf('b.enreg').unavailable).toBe(false);
    expect(fnOf('t.divpie').unavailable).toBe(true);
    expect(fnOf('t.divpie').finalTooltip.desc).not.toContain('bientôt');
    expect(fnOf('t.divpie').unavailableTooltip?.desc).toContain('Arrive bientôt');
  });
});
