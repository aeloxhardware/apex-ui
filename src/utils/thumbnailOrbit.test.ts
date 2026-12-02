import { describe, expect, it } from 'vitest';
import { orbitAfterDrag } from './thumbnailOrbit';

describe('orbitAfterDrag', () => {
  it("tourne selon le glissement horizontal et borne l'élévation", () => {
    const start = { yaw: 0, elevation: 0.5 };
    expect(orbitAfterDrag(start, 10, 0).yaw).toBeGreaterThan(0);
    expect(orbitAfterDrag(start, 0, 10).elevation).toBeLessThan(start.elevation);
    expect(orbitAfterDrag(start, 0, -10_000).elevation).toBeLessThan(Math.PI / 2);
    expect(orbitAfterDrag(start, 0, 10_000).elevation).toBeLessThan(0);
  });
});
