import { describe, expect, it } from 'vitest';
import { shownTooltip, unavailableMark } from './availability';

const PUBLIC = false;
const DEV = true;
const finalTooltip = { title: 'Gyroïde', desc: 'Motif de remplissage.' };
const unavailableTooltip = { title: 'Arrive bientôt', desc: 'Gyroïde : pas encore pris en charge.' };

describe('élément pas encore disponible', () => {
  it('version publique : hachuré, avec son infobulle d’indisponibilité', () => {
    expect(unavailableMark(true, true, PUBLIC)).toBe(true);
    expect(unavailableMark(true, 'motion', PUBLIC)).toBe('motion');
    expect(shownTooltip({ finalTooltip, unavailableTooltip, unavailable: true }, PUBLIC)).toBe(unavailableTooltip);
    expect(shownTooltip({ finalTooltip, unavailable: true }, PUBLIC).desc).toBe('Motif de remplissage. · Arrive bientôt');
  });

  it('développement : apparence et infobulle définitives', () => {
    expect(unavailableMark(true, true, DEV)).toBeUndefined();
    expect(shownTooltip({ finalTooltip, unavailableTooltip, unavailable: true }, DEV)).toBe(finalTooltip);
  });

  it('élément disponible : jamais hachuré', () => {
    for (const dev of [PUBLIC, DEV]) {
      expect(unavailableMark(false, true, dev)).toBeUndefined();
      expect(shownTooltip({ finalTooltip, unavailableTooltip }, dev)).toBe(finalTooltip);
    }
  });
});
