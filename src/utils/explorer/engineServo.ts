/** Une consigne : aller à `to` dès l'instant `at` (s). */
export type Order = readonly [at: number, to: number];

/** Un moteur pas à pas : il rejoint chaque consigne à vitesse constante et s'y arrête net. */
export function createServo(speed: number, rest = 0) {
  let [at, goal, clock] = [rest, rest, 0];
  let orders: readonly Order[] = [];
  return {
    at: () => at,
    /** Où ses consignes le mènent pour finir. */
    goal: () => orders.at(-1)?.[1] ?? goal,
    run: (next: readonly Order[]) => {
      [orders, clock] = [next, 0];
    },
    step: (dt: number) => {
      clock += dt;
      goal = orders.filter(([from]) => from <= clock).at(-1)?.[1] ?? goal;
      at += Math.min(speed * dt, Math.max(-speed * dt, goal - at));
    },
  };
}
