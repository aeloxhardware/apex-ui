import { describe, expect, it } from 'vitest';
import {
  blushOpacity,
  filterCss,
  hueShake,
  initialTone,
  orbMood,
  REFUSAL_PEAK,
  stepBlush,
  SHAKE_DEGREES,
  SHAKE_PERIOD_MS,
  stepTone,
  type OrbMood,
} from './orbColor';

const settle = (mood: OrbMood, energy = 0) => {
  let tone = initialTone('inactive');
  for (let i = 0; i < 300; i++) tone = stepTone(tone, mood, 16, energy);
  return tone;
};

const TIMES = Array.from({ length: 60 }, (_, i) => i * 16);

describe('éclat de la sphère', () => {
  it('la voix prime, puis l’écoute', () => {
    expect(orbMood(true, true)).toBe('speaking');
    expect(orbMood(false, true)).toBe('speaking');
    expect(orbMood(true, false)).toBe('active');
    expect(orbMood(false, false)).toBe('inactive');
  });

  it('vif quand il est actif, terne sinon', () => {
    const [active, idle] = [settle('active'), settle('inactive')];
    expect(active.saturate).toBeGreaterThan(idle.saturate * 3);
    expect(active.brightness).toBeGreaterThan(idle.brightness);
  });

  it('la voix avive et secoue les couleurs ; sans voix, la teinte ne bouge pas', () => {
    const [quiet, loud] = [settle('speaking', 0), settle('speaking', 1)];
    expect(loud.saturate).toBeGreaterThan(quiet.saturate);
    const hues = TIMES.map((t) => hueShake(loud, t));
    expect(Math.max(...hues) - Math.min(...hues)).toBeGreaterThan(SHAKE_DEGREES);
    expect(Math.max(...hues.map(Math.abs))).toBeLessThanOrEqual(SHAKE_DEGREES);
    TIMES.forEach((t) => expect(hueShake(quiet, t)).toBeCloseTo(0, 6));
  });

  it('la voix n’agit que quand il parle', () => {
    expect(settle('active', 1).voice).toBeCloseTo(0, 6);
  });

  it('la secousse reste sous trois battements par seconde (photosensibilité)', () => {
    expect(1000 / SHAKE_PERIOD_MS).toBeLessThan(3);
  });

  it('le changement d’état est progressif', () => {
    const idle = settle('inactive');
    const next = stepTone(idle, 'active', 16, 0);
    expect(next.saturate).toBeGreaterThan(idle.saturate);
    expect(next.saturate - idle.saturate).toBeLessThan(0.2);
  });

  it('un refus : le rose-rouge reste tant que la réponse dure, puis revient à zéro', () => {
    let level = 0;
    const run = (alarmed: boolean, frames: number) => {
      for (let i = 0; i < frames; i++) level = stepBlush(level, alarmed, 16);
      return blushOpacity(level);
    };
    expect(run(false, 10)).toBe(0);
    expect(run(true, 30)).toBeCloseTo(REFUSAL_PEAK, 6);
    expect(run(true, 600)).toBeCloseTo(REFUSAL_PEAK, 6); // dix secondes de réponse : toujours rouge
    expect(run(false, 20)).toBeGreaterThan(0);
    expect(run(false, 60)).toBe(0);
  });

  it('compose la valeur CSS', () => {
    expect(filterCss({ saturate: 1.5, brightness: 1.25, voice: 0 }, 12.34)).toBe(
      'url(#apex-assistant-orb-gradient) hue-rotate(12.3deg) saturate(1.50) brightness(1.25)',
    );
  });
});
