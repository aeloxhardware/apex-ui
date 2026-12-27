import { describe, expect, it } from 'vitest';
import { clampPanelSize, parsePanelSizes } from './panelSizes';

describe('tailles des panneaux du thème Fidèle', () => {
  it('borne la taille choisie', () => {
    expect(clampPanelSize('dock', 100, 1440)).toBe(290);
    expect(clampPanelSize('dock', 2000, 1440)).toBe(600);
    expect(clampPanelSize('dock', 2000, 1000)).toBe(450);
    expect(clampPanelSize('band', 250.4, 900)).toBe(250);
    expect(clampPanelSize('band', 900, 900)).toBe(495);
    expect(clampPanelSize('band', 900, 200)).toBe(130);
  });

  it('relit la préférence et ignore ce qui est illisible', () => {
    expect(parsePanelSizes('{"dock":400,"band":"x"}')).toEqual({ dock: 400, band: null });
    expect(parsePanelSizes('pas du json')).toEqual({ dock: null, band: null });
    expect(parsePanelSizes('null')).toEqual({ dock: null, band: null });
    expect(parsePanelSizes(null)).toEqual({ dock: null, band: null });
  });
});
