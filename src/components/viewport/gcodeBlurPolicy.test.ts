import { describe, expect, it } from 'vitest';
import { gcodeBlurNeeded } from './gcodeBlurPolicy';

describe('gcodeBlurNeeded', () => {
  it('vue du dessus sans tracé enfoui : pas de capture', () => {
    expect(gcodeBlurNeeded(100, 0.15, 0.2)).toBe(false);
    expect(gcodeBlurNeeded(100, 0.15, 0.15)).toBe(false);
  });
  it('vue du dessus avec tracé sous le plateau : capture', () => {
    expect(gcodeBlurNeeded(100, 0.15, -3)).toBe(true);
  });
  it('vue du dessous : toujours capturée', () => {
    expect(gcodeBlurNeeded(-50, 0.15, 0.2)).toBe(true);
  });
});
