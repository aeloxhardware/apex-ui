import { describe, expect, it } from 'vitest';
import { isArrangeShortcut } from './arrangeShortcut';

const key = (extra: Partial<Parameters<typeof isArrangeShortcut>[0]> = {}) => ({
  key: 'a',
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  repeat: false,
  target: null,
  ...extra,
});

describe('isArrangeShortcut', () => {
  it('accepte la touche A seule', () => {
    expect(isArrangeShortcut(key())).toBe(true);
  });

  it('laisse passer Ctrl+A, la répétition et la saisie de texte', () => {
    expect(isArrangeShortcut(key({ ctrlKey: true }))).toBe(false);
    expect(isArrangeShortcut(key({ repeat: true }))).toBe(false);
    expect(isArrangeShortcut(key({ target: { tagName: 'INPUT' } as unknown as EventTarget }))).toBe(false);
  });
});
