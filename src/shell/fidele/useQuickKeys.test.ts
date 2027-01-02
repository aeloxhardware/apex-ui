import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('window', new EventTarget());
const { comboOf } = await import('./useQuickKeys');

const stroke = (key: string, code: string, held: { ctrl?: boolean; shift?: boolean } = {}) =>
  comboOf({ key, code, ctrlKey: held.ctrl ?? false, metaKey: false, shiftKey: held.shift ?? false });

describe('touches des commandes', () => {
  it('lit « + » et « - » sur un clavier français, américain ou au pavé numérique', () => {
    expect(stroke('-', 'Digit6')).toBe('-');
    expect(stroke('-', 'Minus')).toBe('-');
    expect(stroke('+', 'Equal', { shift: true })).toBe('+');
    expect(stroke('+', 'NumpadAdd')).toBe('+');
  });

  it('lit les chiffres par leur place avec Ctrl', () => {
    expect(stroke('è', 'Digit7', { ctrl: true })).toBe('ctrl+7');
    expect(stroke('Q', 'KeyQ', { shift: true })).toBe('shift+q');
  });
});
