import { describe, expect, it } from 'vitest';
import { LOGO_ANIMATION_MS, logoFrame } from './apexLogoAnimation';

describe('logoFrame', () => {
  it("au début, rien n'est tracé et la flèche est invisible", () => {
    const f = logoFrame(0);
    expect(f.traceVisible).toBe(false);
    expect(f.cadreVisible).toBe(false);
    expect(f.flecheOpacity).toBe(0);
  });

  it('pendant la construction, le tracé est visible et le cadre non', () => {
    const f = logoFrame(400);
    expect(f.traceVisible).toBe(true);
    expect(f.cadreVisible).toBe(false);
    expect(f.sides).toHaveLength(3);
  });

  it("à la fin, le logo est celui du fichier logo.svg (flèche déployée, sans décalage)", () => {
    const f = logoFrame(LOGO_ANIMATION_MS);
    expect(f.cadreVisible).toBe(true);
    expect(f.flecheOpacity).toBe(1);
    expect(f.flecheD.startsWith('M1025,440L1205.03,1000L970.46')).toBe(true);
    expect(f.flecheD.endsWith('L627.68,0Z')).toBe(true);
    expect(f.flecheTransform).toBe('translate(0 0)');
  });
});
