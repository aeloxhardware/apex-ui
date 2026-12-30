/** Place la bulle de texte à côté de l'Assistant, à chaque image, sans relire la mise en page. */
import { besidePointer } from '@/utils/besidePointer';
import { followerAt, stepFollower, type Follower } from '@/utils/explorer/softFollow';
import type { Speech } from './explorerStages';

/** Largeur que la bulle contourne : l'Assistant et ses propulseurs (px). */
const WIDE = { width: 140, height: 90 };
const MAX_GAP_S = 0.1;
/** Après un silence plus long que cela, la bulle reparaît directement à sa place, le temps que son texte soit mesuré (ms). */
const SILENCE_MS = 300;
const MEASURE_MS = 80;

export function createTalkMover(box: HTMLElement) {
  const size = { width: box.offsetWidth, height: box.offsetHeight };
  const observer = new ResizeObserver(() => Object.assign(size, { width: box.offsetWidth, height: box.offsetHeight }));
  observer.observe(box);
  let side: Speech['side'];
  let follower: Follower | null = null;
  let last = performance.now();
  let [silentSince, snapUntil]: [number | null, number] = [0, 0];
  return {
    say: (speech: Speech | null) => {
      const now = performance.now();
      if (!speech) {
        silentSince ??= now; // en disparaissant, elle reste du même côté
        return;
      }
      side = speech.side;
      if (silentSince !== null && now - silentSince > SILENCE_MS) snapUntil = now + MEASURE_MS;
      silentSince = null;
    },
    move: (at: { x: number; y: number }) => {
      const now = performance.now();
      const dt = Math.min(MAX_GAP_S, (now - last) / 1000);
      last = now;
      const { left, top } = besidePointer(at, size, WIDE, { width: window.innerWidth, height: window.innerHeight }, side);
      const goal = { x: left, y: top };
      follower = follower && now > snapUntil ? stepFollower(follower, goal, dt) : followerAt(goal);
      box.style.transform = `translate3d(${follower.x.toFixed(2)}px, ${follower.y.toFixed(2)}px, 0)`;
    },
    dispose: () => observer.disconnect(),
  };
}
