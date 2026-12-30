// Explosion d'une bobine jetée hors de l'AMS (ADR 0013 et 0015) : l'interface est aspirée vers le point d'impact et avale la bobine,
// puis un champignon de feu et de fumée en jaillit. Sans WebGL2 il n'y a rien ; sans image de la fenêtre (navigateur), l'explosion
// vient seule.
import type { FilamentFinish } from '@/utils/filamentCatalog';
import {
  aimAt,
  canCapture,
  endExplosions,
  forgetShots,
  liveFilm,
  shootAtGrab,
  startExplosion,
  startFilm,
  stopFilm,
  warmUpExplosions,
  type Aim,
} from './explosion';

/** Point de la fenêtre et côté vers lequel part la matière. */
interface BurstPoint {
  x: number;
  y: number;
  inX: number;
  inY: number;
}

interface ExplodingSpool {
  color: string;
  height: number;
  width?: number;
  finish?: FilamentFinish | null;
  label?: string;
  /** Inclinaison (rad) et rotation (rad/s) à l'arrivée. */
  angle?: number;
  spin?: number;
}

/** Largeur d'une bobine de hauteur 1 (viewBox 55 × 100). */
const SPOOL_RATIO = 0.55;
/** Ce qu'elle couvre autour de son centre, ombre comprise, en hauteurs de bobine. */
const SPOOL_REACH = 0.9;

export { endExplosions, warmUpExplosions };

/** Plus aucune bobine dehors : on ne filme plus, et rien de la fenêtre ne reste en mémoire. */
export function forgetInterface(): void {
  forgetShots();
  stopFilm();
}

/** Le film montre déjà la fenêtre, sans la bobine : pas de photo à prendre. */
const FILMED: Aim = { whenReady: (then) => then(null), drop: () => undefined };

/** Bobine prise : le moteur se prépare et la fenêtre est mise en mémoire, pour que rien n'accroche au moment de l'impact. */
export function getReadyToExplode(): void {
  warmUpExplosions();
  void startFilm();
  void shootAtGrab();
}

/** Bobine lancée : prépare l'image de la fenêtre pour le point `at`, qu'elle atteindra dans `inMs`. */
export function aimSpoolExplosion(at: BurstPoint, spool: ExplodingSpool, inMs: number): Aim | null {
  if (!canCapture()) return null;
  if (liveFilm()) return FILMED;
  const half = SPOOL_REACH * spool.height;
  return aimAt({ left: at.x - half, top: at.y - half, right: at.x + half, bottom: at.y + half }, inMs);
}

/**
 * Joue une explosion par-dessus l'interface. `aim` : image préparée pendant le vol, demandée ici à défaut. Rend la durée de
 * l'aspiration qui la précède (ms), 0 s'il n'y en a pas.
 */
export function playSpoolExplosion(at: BurstPoint, spool: ExplodingSpool, aim: Aim | null = null): number {
  const ready = aim ?? aimSpoolExplosion(at, spool, 0);
  const look = { width: spool.height * SPOOL_RATIO, ...spool };
  const lead = startExplosion({ at, suction: ready && { spool: look, whenShot: ready.whenReady } });
  if (lead === null) ready?.drop();
  return lead ?? 0;
}
