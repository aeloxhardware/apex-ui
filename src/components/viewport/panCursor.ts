// Curseur « Déplacer » pendant qu'on glisse la vue au bouton du milieu (demande de l'utilisateur, 2026-12-28), que ce soit
// l'image ou la caméra qui se déplace (cf. `setupApplyPanMode`).
import type { ViewportState } from './viewportState';

const PAN_BUTTON = 1;

/** Marque le canvas `data-apex-panning` le temps du geste ; la règle est dans globals.css. */
export function setupPanCursor(st: Pick<ViewportState, 'canvas' | 'scene' | 'sketchRectActive'>): void {
  const { canvas, scene } = st;
  const onDown = (event: PointerEvent) => {
    // En dessin d'esquisse, le viseur aimanté tient lieu de curseur.
    if (event.button === PAN_BUTTON && !st.sketchRectActive) canvas.dataset.apexPanning = '';
  };
  const onEnd = () => {
    delete canvas.dataset.apexPanning;
  };
  const ends = ['pointerup', 'pointercancel', 'blur'] as const;
  canvas.addEventListener('pointerdown', onDown);
  ends.forEach((type) => window.addEventListener(type, onEnd));
  scene.onDisposeObservable.addOnce(() => {
    canvas.removeEventListener('pointerdown', onDown);
    ends.forEach((type) => window.removeEventListener(type, onEnd));
  });
}
