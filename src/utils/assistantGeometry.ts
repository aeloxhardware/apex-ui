/**
 * Ordres de géométrie de l'Assistant : « vers moi », « à gauche »… ne veulent rien dire sans la caméra. Le service
 * transmet les mots tels quels ; le sens est calculé ici, d'après ce que l'utilisateur voit. Repère Babylon (Y vertical) ;
 * les axes X, Y, Z cités par l'utilisateur sont ceux de l'imprimante (Z vertical).
 */
import { Axis, Quaternion, Vector3 } from 'babylonjs';

/** Directions de l'écran, en coordonnées du monde (`camera.getDirection`). */
export interface ViewFrame {
  forward: Vector3;
  right: Vector3;
  up: Vector3;
}

const PRINTER_AXES: Record<string, Vector3> = { x: Axis.X, y: Axis.Z, z: Axis.Y };

/** La direction dans le plan du plateau, ramenée à l'axe du plateau le plus proche. */
function onPlate(v: Vector3): Vector3 {
  if (Math.abs(v.x) >= Math.abs(v.z)) return new Vector3(Math.sign(v.x) || 1, 0, 0);
  return new Vector3(0, 0, Math.sign(v.z) || 1);
}

/** Direction désignée par un mot de l'utilisateur, ou null. Vue de dessus : le haut de l'écran est « le fond ». */
export function towardVector(toward: string, view: ViewFrame): Vector3 | null {
  const flat = Math.hypot(view.forward.x, view.forward.z);
  const away = onPlate(flat > 0.2 ? view.forward : view.up);
  const right = onPlate(view.right);
  const table: Record<string, Vector3> = {
    away,
    me: away.scale(-1),
    right,
    left: right.scale(-1),
    up: Axis.Y.clone(),
    down: Axis.Y.scale(-1),
  };
  return table[toward] ?? null;
}

/**
 * Rotation demandée : axe du monde et angle signé (radians). Autour d'un axe couché, « vers moi » est le sens où le haut
 * de la pièce vient vers soi ; autour de la verticale, « à gauche » est le sens où sa face avant part à gauche.
 * Null : le mot ne désigne aucun sens pour cet axe (« vers moi » autour d'un axe qui pointe vers soi).
 */
export function rotationFor(axis: string, degrees: number, toward: string, view: ViewFrame): { axis: Vector3; angle: number } | null {
  const around = PRINTER_AXES[axis] ?? impliedAxis(toward, view);
  if (!around) return null;
  const angle = (degrees * Math.PI) / 180;
  const target = towardVector(toward, view);
  if (!target) return { axis: around.clone(), angle };
  const vertical = Math.abs(around.y) > 0.5;
  const probe = vertical ? (towardVector('me', view) as Vector3) : Axis.Y;
  const turned = probe.applyRotationQuaternion(Quaternion.RotationAxis(around, 0.1));
  const score = Vector3.Dot(turned.subtract(probe), target);
  if (Math.abs(score) < 0.03) return null;
  return { axis: around.clone(), angle: Math.sign(score) * Math.abs(angle) };
}

/** Sans axe cité : « vers moi » bascule autour de l'axe horizontal de l'écran, « à gauche » pivote autour de la verticale. */
function impliedAxis(toward: string, view: ViewFrame): Vector3 | null {
  if (toward === 'me' || toward === 'away') return towardVector('right', view);
  return toward === 'left' || toward === 'right' ? Axis.Y : null;
}
