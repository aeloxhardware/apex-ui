import { describe, expect, it } from 'vitest';
import { cameraAbovePlate, plateActionsEnabled } from './plateActionsPolicy';

describe('plateActionsPolicy', () => {
  it('caméra sous le plateau : pas de boutons (contours parasites vus du dessous)', () => {
    expect(cameraAbovePlate(-134, 65.1)).toBe(false);
    expect(plateActionsEnabled({ modeling: false, previewActive: false, aboveCamera: false })).toBe(false);
  });
  it('caméra au-dessus : boutons affichés', () => {
    expect(cameraAbovePlate(245, 65.1)).toBe(true);
    expect(plateActionsEnabled({ modeling: false, previewActive: false, aboveCamera: true })).toBe(true);
  });
  it('les anciennes conditions restent respectées', () => {
    const base = { modeling: false, previewActive: false, aboveCamera: true };
    expect(plateActionsEnabled({ ...base, modeling: true })).toBe(false);
    expect(plateActionsEnabled({ ...base, previewActive: true })).toBe(false);
  });
});
