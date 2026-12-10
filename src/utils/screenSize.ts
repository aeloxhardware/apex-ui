import type * as BABYLON from 'babylonjs';

/**
 * Taille de la vue 3D à l'écran, en px CSS (l'unité de `scene.pointerX` / `pointerY`). Le tampon de rendu
 * (`getRenderWidth`) en diffère dès que l'échelle de rendu n'est pas 1 : Prévisualisation suréchantillonnée,
 * mise à l'échelle de l'écran. À utiliser pour comparer une projection à la position du pointeur.
 */
export function screenSize(engine: BABYLON.AbstractEngine): { width: number; height: number } {
  const scaling = engine.getHardwareScalingLevel();
  return { width: engine.getRenderWidth() * scaling, height: engine.getRenderHeight() * scaling };
}
