/** Les pièces d'or qui jaillissent quand l'Assistant croit au trésor de l'arc-en-ciel (ADR 0020). Logique pure, en pixels de la fenêtre (y vers le bas). */
interface Point {
  x: number;
  y: number;
}

export interface Coin extends Point {
  vx: number;
  vy: number;
  radius: number;
  /** Inclinaison à l'écran, tour sur elle-même (rad), et vitesse de ce tour (rad/s). */
  tilt: number;
  turn: number;
  rate: number;
  age: number;
  life: number;
}

/** Chance que les pièces sortent, quand il parle de trésor (choix de l'utilisateur). */
export const COIN_RISK = 0.6;
export const MOST_COINS = 40;
/** Il a le temps de poser la question avant qu'elles sortent ; puis elles sortent une à une (s). */
const WAIT_S = 1.1;
const APART_S = 0.045;
const GRAVITY = 950;

const tossed = ({ x, y }: Point, random: () => number): Coin => ({
  x: x + 24 * (random() - 0.5),
  y,
  vx: 460 * (random() - 0.5),
  vy: -300 - 260 * random(),
  radius: 6 + 3 * random(),
  tilt: Math.PI * random(),
  turn: 2 * Math.PI * random(),
  rate: (random() < 0.5 ? -1 : 1) * (5 + 6 * random()),
  age: 0,
  life: 1.3 + 0.4 * random(),
});

const fall = (coin: Coin, dt: number): Coin => ({
  ...coin,
  x: coin.x + coin.vx * dt,
  y: coin.y + coin.vy * dt + 0.5 * GRAVITY * dt * dt,
  vy: coin.vy + GRAVITY * dt,
  turn: coin.turn + coin.rate * dt,
  age: coin.age + dt,
});

export function createCoinShower(random: () => number = Math.random) {
  let coins: Coin[] = [];
  let [left, wait] = [0, 0];
  return {
    start: () => ([left, wait] = [MOST_COINS, WAIT_S]),
    /** `from` : d'où elles jaillissent. */
    step: (dt: number, from: Point) => {
      coins = coins.map((coin) => fall(coin, dt)).filter(({ age, life }) => age < life);
      wait -= dt;
      for (; left > 0 && wait <= 0; left--, wait += APART_S) coins.push(tossed(from, random));
    },
    coins: (): readonly Coin[] => coins,
  };
}
