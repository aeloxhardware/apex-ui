import { describe, expect, it } from 'vitest';
import { isSaveShortcut } from './use-save-shortcut';

const key = (over: Partial<Parameters<typeof isSaveShortcut>[0]>) => ({
  key: 's',
  ctrlKey: true,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...over,
});

describe('isSaveShortcut', () => {
  it('reconnaît Ctrl+S et Cmd+S, majuscule ou non', () => {
    expect(isSaveShortcut(key({}))).toBe(true);
    expect(isSaveShortcut(key({ ctrlKey: false, metaKey: true }))).toBe(true);
    expect(isSaveShortcut(key({ key: 'S' }))).toBe(true);
  });
  it('ignore S seul, Ctrl+Maj+S, Ctrl+Alt+S et les autres touches', () => {
    expect(isSaveShortcut(key({ ctrlKey: false }))).toBe(false);
    expect(isSaveShortcut(key({ shiftKey: true }))).toBe(false);
    expect(isSaveShortcut(key({ altKey: true }))).toBe(false);
    expect(isSaveShortcut(key({ key: 'd' }))).toBe(false);
  });
});
