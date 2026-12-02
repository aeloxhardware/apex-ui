import { describe, expect, it } from 'vitest';
import { PACING, advancePacer, initialPacer, pacerFinished, revealSpeed, type PacerInput, type PacerState } from './assistantPacing';

const step = (state: PacerState, patch: Partial<PacerInput>): PacerState =>
  advancePacer(state, { available: 100, charsPerS: 40, done: false, dt: 1 / 60, ...patch });

/** Simule `seconds` d'images à 60 Hz. */
function simulate(seconds: number, input: Partial<PacerInput>, from: PacerState = initialPacer): PacerState {
  let s = from;
  for (let i = 0; i < Math.round(seconds * 60); i++) s = step(s, input);
  return s;
}

describe('revealSpeed', () => {
  it('suit le débit mesuré, borné entre le minimum et le maximum', () => {
    expect(revealSpeed(5, 50, false)).toBe(50);
    expect(revealSpeed(5, 3, false)).toBe(PACING.minCps);
    expect(revealSpeed(5, 500, false)).toBe(PACING.maxCps);
  });

  it('utilise un débit par défaut tant que le service n’en a pas mesuré', () => {
    expect(revealSpeed(5, 0, false)).toBe(PACING.defaultCps);
  });

  it('accélère quand le retard s’accumule, avec un plafond', () => {
    expect(revealSpeed(200, 40, false)).toBeCloseTo(200 / PACING.catchUpSeconds);
    expect(revealSpeed(10_000, 40, false)).toBe(PACING.catchUpMaxCps);
  });

  it('une fois la réponse terminée, finit en une seconde au plus', () => {
    expect(revealSpeed(100, 20, true)).toBeGreaterThanOrEqual(100 / PACING.finishSeconds);
  });
});

describe('advancePacer', () => {
  it('attend un petit tampon au départ, puis dévoile', () => {
    let s = step(initialPacer, { available: 2 });
    expect(s.revealed).toBe(0);
    s = simulate(PACING.startDelaySeconds + 0.1, { available: 2 }, s);
    expect(s.revealed).toBeGreaterThan(0);
    expect(step(initialPacer, { available: PACING.startBufferChars }).revealed).toBeGreaterThan(0);
  });

  it('ne dévoile jamais plus que ce qui est reçu', () => {
    const s = simulate(5, { available: 30 });
    expect(s.revealed).toBe(30);
  });

  it('suit sans retard un flux régulier au rythme mesuré (à ±10 %)', () => {
    let s = initialPacer;
    for (let i = 0; i < 4 * 60; i++) {
      s = step(s, { available: (i / 60) * 50 + 10, charsPerS: 50 });
    }
    expect(s.revealed).toBeGreaterThan(200 * 0.9);
    expect(s.revealed).toBeLessThanOrEqual(210);
  });

  it('suit un flux qui arrive par à-coups sans jamais dépasser ce qui est reçu ni reculer', () => {
    let s = initialPacer;
    let available = 0;
    let previous = 0;
    for (let i = 0; i < 600; i++) {
      if (i % 20 === 0) available += 12; // un jeton toutes les 1/3 s
      s = step(s, { available, charsPerS: 36 });
      expect(s.revealed).toBeLessThanOrEqual(available);
      expect(s.revealed).toBeGreaterThanOrEqual(previous);
      previous = s.revealed;
    }
    expect(s.revealed).toBeGreaterThan(available - 14);
  });

  it('dévoile tout vite quand la réponse est terminée', () => {
    const s = simulate(PACING.finishSeconds + 0.05, { available: 200, charsPerS: 14, done: true }, { revealed: 20, waited: 1, doneFor: 0 });
    expect(s.revealed).toBe(200);
  });

  it('ne recule pas si le texte reçu diminue (resynchronisation)', () => {
    expect(step({ revealed: 50, waited: 1, doneFor: 0 }, { available: 40 }).revealed).toBe(40);
  });
});

describe('pacerFinished', () => {
  it('le curseur disparaît seulement quand tout est affiché et la réponse terminée', () => {
    expect(pacerFinished({ revealed: 10, waited: 0, doneFor: 0 }, 10, true)).toBe(true);
    expect(pacerFinished({ revealed: 10, waited: 0, doneFor: 0 }, 10, false)).toBe(false);
    expect(pacerFinished({ revealed: 5, waited: 0, doneFor: 0 }, 10, true)).toBe(false);
  });
});
