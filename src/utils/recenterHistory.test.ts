import { describe, expect, it } from 'vitest';
import { recenterStep } from './recenterHistory';

const entry = { before: 'G1 X300', after: 'G1 X90' };

describe('annulation du recentrage', () => {
  it('annule puis rétablit', () => {
    expect(recenterStep(entry, 'G1 X90', 'undo')).toBe('G1 X300');
    expect(recenterStep(entry, 'G1 X300', 'redo')).toBe('G1 X90');
  });

  it('ne touche pas un autre G-code', () => {
    expect(recenterStep(entry, 'G1 X1', 'undo')).toBeNull();
    expect(recenterStep(entry, 'G1 X300', 'undo')).toBeNull();
  });
});
