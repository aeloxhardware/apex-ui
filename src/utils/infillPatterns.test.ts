import { describe, expect, it } from 'vitest';
import { patternIconSrc } from '@/lib/icons/creality/patternIcons';
import { getEngineSetting } from './engineSettings';
import { ENGINE_PATTERN_ICON, INFILL_PATTERNS, WAITING_PATTERNS } from './infillPatterns';

describe('motifs de remplissage', () => {
  it('ont tous leur icône de Creality Print, à l’orange d’Apex', () => {
    expect(INFILL_PATTERNS).toHaveLength(33);
    for (const { key } of INFILL_PATTERNS) {
      expect(decodeURIComponent(patternIconSrc(key) ?? ''), key).toContain('viewBox');
      expect(decodeURIComponent(patternIconSrc(key) ?? ''), key).not.toMatch(/#(17cc5f|15c059|31b063)|rgb\(23, 204, 95\)/i);
    }
  });

  it('donnent une icône à chaque motif du moteur', () => {
    const engine = getEngineSetting('toolpath2d.infill_pattern')?.enum ?? [];
    expect(engine.length).toBeGreaterThan(0);
    expect(engine.filter((name) => !patternIconSrc(ENGINE_PATTERN_ICON[name] ?? name))).toEqual([]);
  });

  it('ne proposent pas deux fois la grille', () => {
    expect(WAITING_PATTERNS.some(({ key }) => key === 'grid')).toBe(false);
  });
});
