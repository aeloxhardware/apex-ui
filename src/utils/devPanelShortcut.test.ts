import { describe, expect, it } from 'vitest';
import { isDevPanelShortcut } from './devPanelShortcut';

const key = (over = {}) => ({ code: 'KeyD', ctrlKey: true, altKey: true, metaKey: false, shiftKey: false, repeat: false, ...over });

describe('Ctrl + Alt + D', () => {
  it('ouvre le panneau de développeur', () => expect(isDevPanelShortcut(key())).toBe(true));

  it('rien d’autre ne l’ouvre, ni une touche gardée enfoncée', () => {
    for (const over of [{ ctrlKey: false }, { altKey: false }, { shiftKey: true }, { metaKey: true }, { repeat: true }, { code: 'KeyE' }])
      expect(isDevPanelShortcut(key(over)), JSON.stringify(over)).toBe(false);
  });
});
