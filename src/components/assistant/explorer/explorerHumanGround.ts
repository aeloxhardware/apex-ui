/** Sur quoi marche l'Assistant devenu humain (ADR 0022) : le bas de la fenêtre, ou le plateau s'il y a été posé. */
import { emitApex } from '@/events/apexEvents';
import type { Human, View } from '@/utils/explorer/human/human';
import { keepOn, landingOn, plateMap, strollRoom, type Perch, type PlateView } from '@/utils/explorer/human/plateGround';
import { viewSize } from './explorerStages';

/** Il ne s'approche pas plus du bord de la fenêtre (px). */
const EDGE_PX = 60;

/** Le plateau actif à l'écran ; `null` s'il est caché. */
export function seePlate(): PlateView | null {
  let seen: PlateView | null = null;
  emitApex('apex-explorer-plate', { reply: (plate) => (seen = plate) });
  return seen;
}

const windowView = (): View => {
  const { width, height } = viewSize();
  return { left: EDGE_PX, right: width - EDGE_PX, floor: height };
};

/** Un seul Assistant à la fois : sa place sur le plateau, et où elle était à l'écran à l'image d'avant. */
let perch: (Perch & { x: number }) | null = null;

export const leavePlate = () => (perch = null);

/** Lâché au-dessus du plateau, il s'y pose ; sinon il tombe au bas de la fenêtre. */
export function dropFrom(human: Human): boolean {
  const plate = seePlate();
  const feet = human.feet();
  const spot = plate && human.grown() >= 1 ? landingOn(plate, feet, human.at().y) : null;
  const at = plate && spot ? plateMap(plate).toScreen(spot) : null;
  perch = spot && at ? { ...spot, x: at.x } : null;
  // Ses pieds dépassent devant : il se hisse d'un bond.
  human.release(at ? Math.max(0, feet.y - at.y) : 0);
  return perch !== null;
}

/** Le sol de cet instant. Si la vue tourne, il reste à sa place sur le plateau ; si le plateau disparaît, il tombe. */
export function groundFor(human: Human): View {
  const plate = perch && seePlate();
  const at = plate && perch ? plateMap(plate).toScreen(perch) : null;
  if (!plate || !perch || !at || at.y > viewSize().height) {
    perch = null;
    return windowView();
  }
  human.shift(at.x - perch.x);
  const [left, right] = strollRoom(plate, at);
  return { left, right, floor: at.y };
}

/** Il a bougé : sa place sur le plateau le suit. */
export function followPerch(human: Human, { floor }: View) {
  const plate = perch && seePlate();
  if (!plate) return;
  const { toPlate } = plateMap(plate);
  const { x } = human.at();
  perch = { ...keepOn(toPlate({ x, y: floor }), plate.round), x };
}
