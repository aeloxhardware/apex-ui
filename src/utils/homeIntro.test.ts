import { describe, expect, it } from 'vitest';
import { canPlayIntro } from './homeIntro';

describe('canPlayIntro', () => {
  const ok = { splashDone: true, windowFocused: true, pageVisible: true };
  it('joue quand le splash est fini et la fenêtre au premier plan', () => {
    expect(canPlayIntro(ok)).toBe(true);
  });
  it.each(['splashDone', 'windowFocused', 'pageVisible'] as const)('attend si %s est faux', (key) => {
    expect(canPlayIntro({ ...ok, [key]: false })).toBe(false);
  });
});
