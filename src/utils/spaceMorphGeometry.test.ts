import { describe, expect, it } from 'vitest';
import {
  PANEL_LEFT,
  PILL_TOP,
  PREVIEW_PANEL_W,
  modelingMorphStage,
  previewGeometry,
  previewMorphStage,
  previewPanelHeights,
} from './spaceMorphGeometry';

const VIEWPORTS = [700, 900, 1080, 1440];

describe('panneau de Prévisualisation fusionné et collé au bord', () => {
  it.each(VIEWPORTS)('le panneau entier couvre les deux parties sans espace (hauteur %i)', (h) => {
    const { upperH, lowerH } = previewPanelHeights(h);
    const { upper, panel } = previewGeometry(h);
    expect(panel.y).toBe(upper.y);
    expect(panel.h).toBe(upperH + lowerH);
  });

  it.each(VIEWPORTS)('le bas du panneau reste à 236 px du bas de l’écran quand la place suffit (hauteur %i)', (h) => {
    const { panel } = previewGeometry(h);
    if (h - 236 - 250 - PILL_TOP < 120) return; // hauteur minimale de la partie haute atteinte
    expect(PILL_TOP + panel.y + panel.h).toBeCloseTo(h - 236, 6);
  });

  it('le verre déborde à gauche de l’écran de son rayon et finit à PREVIEW_PANEL_W', () => {
    const { panel } = previewGeometry(1080);
    const screenLeft = PANEL_LEFT + panel.x;
    expect(screenLeft).toBe(-panel.r);
    expect(screenLeft + panel.w).toBe(PREVIEW_PANEL_W);
  });

  it('la scène des verres animés part du bord de la fenêtre et du haut du panneau', () => {
    const stage = previewMorphStage(1080);
    const { panel } = previewGeometry(1080);
    expect(stage.left).toBe(0);
    expect(stage.dx).toBe(PANEL_LEFT);
    expect(stage.top).toBe(PILL_TOP + panel.y);
    expect(stage.top + stage.dy).toBe(PILL_TOP);
    expect(stage.height).toBeGreaterThanOrEqual(panel.h);
  });

  it('la scène du morph Modélisation contient le panneau collé au bord', () => {
    const stage = modelingMorphStage(1080);
    const { panel } = previewGeometry(1080);
    expect(stage.left).toBe(0);
    expect(stage.width).toBeGreaterThanOrEqual(PREVIEW_PANEL_W);
    expect(stage.top).toBeLessThanOrEqual(PILL_TOP + panel.y);
    expect(stage.top + stage.height).toBeGreaterThanOrEqual(PILL_TOP + panel.y + panel.h);
  });
});
