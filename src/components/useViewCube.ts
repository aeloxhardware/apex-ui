import { useEffect, useRef, useState } from 'react';
import { emitApex, onApex } from '@/events/apexEvents';
import { gizmoDrawOrder, type GizmoAxis } from './viewCubeGeometry';

// Extrémités des axes en coordonnées 3D unitaires, projetées ensuite en 2D selon alpha/beta caméra
const AXES: GizmoAxis[] = [
  { key: 'x+', label: 'X', color: '#ff3b3b', dir: [1, 0, 0], alpha: 0, beta: Math.PI / 2 },
  { key: 'x-', label: '', color: '#7a2323', dir: [-1, 0, 0], alpha: Math.PI, beta: Math.PI / 2 },
  { key: 'z+', label: 'Z', color: '#3b7bff', dir: [0, 1, 0], alpha: -Math.PI / 2, beta: 0.01 },
  { key: 'z-', label: '', color: '#9db8f5', dir: [0, -1, 0], alpha: -Math.PI / 2, beta: Math.PI - 0.01 },
  { key: 'y+', label: 'Y', color: '#3bff5c', dir: [0, 0, 1], alpha: Math.PI / 2, beta: Math.PI / 2 },
  { key: 'y-', label: '', color: '#1f7a2f', dir: [0, 0, -1], alpha: -Math.PI / 2, beta: Math.PI / 2 },
];

// Vue normale : la caméra regarde le long de la diagonale +X +Y +Z (les trois composantes égales).
const DIAGONAL_VIEW = { alpha: Math.PI / 4, beta: Math.acos(1 / Math.sqrt(3)) };

// Tolérance d'alignement (~1,7°) : assez large pour absorber l'arrivée d'une transition de
// caméra animée, assez étroite pour qu'une orbite manuelle désarme aussitôt l'inversion.
const ANGLE_EPSILON = 0.03;
// Durée de la transition de caméra déclenchée par un clic (20 frames à 60 fps dans
// Viewport3D), plus une marge : tant qu'elle court, un écart d'angle ne signale pas une orbite.
const VIEW_TRANSITION_MS = 450;

/** Gizmo d'axes et vues : état et gestes, communs à tous les thèmes. */
export function useViewCube() {
  const [orbitOn, setOrbitOn] = useState(false);
  const [camAngles, setCamAngles] = useState({ alpha: Math.PI / 4, beta: Math.PI / 3 });
  // Dernier axe atteint par un clic sur le gizmo, seul état qui autorise l'inversion.
  const lastClickedKeyRef = useRef<string | null>(null);
  // Angles visés par ce clic et instant où il a eu lieu, pour reconnaître la vue qu'il a
  // produite une fois la transition terminée.
  const lastClickedAnglesRef = useRef<{ alpha: number; beta: number; at: number } | null>(null);

  // Démonté (espace sans 3D) : le mode orbital ne doit pas rester actif sans son bouton.
  useEffect(() => () => emitApex('apex-orbit-view-mode', { enabled: false }), []);

  useEffect(() => {
    const handleCameraUpdated = (angles: { alpha: number; beta: number }) => {
      setCamAngles(angles);

      // `apex-camera-updated` ne dit pas d'où vient le mouvement. Un clic sur le gizmo lance une
      // transition animée : pendant celle-ci les angles diffèrent encore de la cible, et les
      // comparer désarmerait aussitôt le marqueur que le clic vient de poser. On laisse donc
      // passer la durée de l'animation avant de considérer qu'un écart vient d'une orbite
      // manuelle de l'utilisateur, seul cas où l'inversion doit être désarmée.
      const target = lastClickedAnglesRef.current;
      if (!target || performance.now() - target.at < VIEW_TRANSITION_MS) return;
      const delta = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      if (delta(angles.alpha, target.alpha) > ANGLE_EPSILON || delta(angles.beta, target.beta) > ANGLE_EPSILON) {
        lastClickedKeyRef.current = null;
        lastClickedAnglesRef.current = null;
      }
    };
    return onApex('apex-camera-updated', handleCameraUpdated);
  }, []);

  const triggerView = (key: string, alpha: number, beta: number) => {
    lastClickedKeyRef.current = key;
    lastClickedAnglesRef.current = { alpha, beta, at: performance.now() };
    emitApex('apex-set-camera-custom', { alpha, beta });
  };

  const toggleOrbit = () => {
    emitApex('apex-orbit-view-mode', { enabled: !orbitOn });
    setOrbitOn(!orbitOn);
  };

  const points = gizmoDrawOrder(AXES, camAngles.alpha, camAngles.beta);

  const clickPoint = (p: (typeof points)[number]) => {
    // L'inversion n'est offerte que si la vue courante vient d'un clic sur CE point précis.
    // Se fier à l'axe géométriquement le plus proche de la caméra inverserait aussi une vue
    // simplement orientée « à peu près » à la souris, que l'utilisateur voulait juste cadrer.
    if (p.key === lastClickedKeyRef.current) {
      const oppositeKey = p.key.endsWith('+') ? p.key.replace('+', '-') : p.key.replace('-', '+');
      const opposite = AXES.find((a) => a.key === oppositeKey);
      if (opposite) {
        triggerView(opposite.key, opposite.alpha, opposite.beta);
        return;
      }
    }
    triggerView(p.key, p.alpha, p.beta);
  };
  const goHome = () => triggerView('diagonal', DIAGONAL_VIEW.alpha, DIAGONAL_VIEW.beta);

  return { orbitOn, toggleOrbit, points, clickPoint, goHome };
}
