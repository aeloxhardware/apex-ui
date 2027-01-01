import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { Human, HUMAN_PX, tossInto, travelOf } from './human';
import { BONE_COUNT, bonesOf, gripIn, jointIn, lowest, packBones, restPose, seatIn } from './humanBones';
import { createPlayer, learnMoves, readMoves, secondsOf, type MoveName } from './humanMoves';
import * as phrases from './humanPhrases';
import rig from './rig.json';

const DT = 1 / 60;
const VIEW = { left: 60, right: 1540, floor: 900 };
/** Rang des os : cheville gauche, puis droite sept rangs plus loin ; tête. */
const [ANKLE, HEAD] = [10, 4];
const MOVES: MoveName[] = [
  'idle',
  'walk',
  'run',
  'stop',
  'jump',
  'leap',
  'cartwheel',
  'flip',
  'spin',
  'hang',
  'sit',
  'fall',
  'land',
  'rise',
];

beforeAll(() => {
  const file = readFileSync('src/assets/models/human-moves.bin');
  learnMoves(readMoves(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer));
});

/** Tout ce que montre un mouvement, image par image. */
function played(name: MoveName, seconds = secondsOf(name)) {
  const player = createPlayer(name);
  return Array.from({ length: Math.floor(seconds / DT) }, () => {
    player.step(DT);
    const { pose, ...place } = player.now();
    return { bones: bonesOf(pose), ...place };
  });
}
const isStanding = (human: Human) => VIEW.floor - human.at().y > 0.6 * HUMAN_PX;

describe('mouvements captés', () => {
  it('sont tous là, avec une articulation par os', () => {
    expect(rig).toHaveLength(BONE_COUNT);
    expect(packBones(bonesOf(restPose()))).toHaveLength(16 * BONE_COUNT);
    [...MOVES, 'talk' as const, 'laugh' as const].forEach((name) => expect(secondsOf(name), name).toBeGreaterThan(0.6));
  });

  it('en marchant, chaque pied se lève à son tour et l’autre reste au sol', () => {
    const feet = played('walk', 2.2).map(({ bones }) => [0, 7].map((side) => jointIn(bones, ANKLE + side)[1] - lowest(bones)));
    [0, 1].forEach((side) => expect(Math.max(...feet.map((pair) => pair[side] ?? 0))).toBeGreaterThan(0.1));
    feet.forEach((pair) => expect(Math.min(...pair)).toBeLessThan(0.13));
  });

  it('debout, la tête est en haut ; pendu, les mains sont au-dessus d’elle ; assis, les fesses au-dessus des semelles', () => {
    played('idle').forEach(({ bones }) => expect(jointIn(bones, HEAD)[1] - lowest(bones)).toBeGreaterThan(0.85));
    played('hang').forEach(({ bones }) => expect(gripIn(bones)[1]).toBeGreaterThan(jointIn(bones, HEAD)[1]));
    played('sit').forEach(({ bones }) => expect(seatIn(bones)[1] - lowest(bones)).toBeGreaterThan(0.12));
  });

  it('quitte vraiment le sol quand il saute, et y revient', () => {
    (['jump', 'leap', 'flip', 'spin'] as const).forEach((name) => {
      const lifts = played(name).map(({ lift }) => lift);
      expect(Math.max(...lifts), name).toBeGreaterThan(0.12);
      expect(lifts[lifts.length - 1], name).toBeLessThan(0.05);
    });
  });

  it('passe d’un mouvement à l’autre, même coupé en route, sans qu’une articulation saute', () => {
    const player = createPlayer('idle');
    let last = bonesOf(player.now().pose);
    const steps = [...MOVES, ...[...MOVES].reverse()].flatMap((name) => {
      player.play(name, { fade: 0.3 });
      return Array.from({ length: 11 }, () => {
        player.step(DT);
        const bones = bonesOf(player.now().pose);
        const moved = rig.map((_, i) => Math.hypot(...jointIn(bones, i).map((v, k) => v - (jointIn(last, i)[k] ?? 0))));
        last = bones;
        return Math.max(...moved);
      });
    });
    // Un poing lancé à pleine vitesse fait déjà 0,06 de sa taille par image.
    expect(Math.max(...steps)).toBeLessThan(0.17);
  });
});

describe('corps en mouvement', () => {
  it('tombe, se reçoit au bas de la fenêtre et n’en sort jamais', () => {
    const human = new Human({ x: 400, y: 200 }, 1);
    for (let t = 0; t < 4; t += DT) {
      human.live(DT, VIEW, {});
      expect(human.at().y).toBeLessThan(VIEW.floor);
    }
    expect(human.isDown()).toBe(true);
    expect(isStanding(human)).toBe(true);
  });

  it('marche ou court jusqu’où on lui demande, tourné du bon côté, et plus vite en courant', () => {
    const seconds = [false, true].map((run) => {
      const human = new Human({ x: 200, y: 600 }, 1);
      let [there, t, turned] = [false, 0, 0];
      for (; !there && t < 14; t += DT) {
        there = human.live(DT, VIEW, { goal: 1300, run });
        turned = Math.max(turned, human.frame().yaw);
      }
      expect(Math.abs(human.at().x - 1300)).toBeLessThan(70);
      expect(turned).toBeGreaterThan(0.8);
      return t;
    });
    expect(seconds[1]).toBeLessThan(0.75 * (seconds[0] ?? 0));
    expect(seconds[0]).toBeLessThan(12);
  });

  it('bondit s’accrocher par les mains, y reste, puis retombe', () => {
    const human = new Human({ x: 800, y: 700 }, 1);
    for (let t = 0; t < 4; t += DT) human.live(DT, VIEW, {});
    const edge = { x: 820, y: 360 };
    let [on, t] = [false, 0];
    for (; !on && t < 4; t += DT) on = human.cling(DT, VIEW, edge, 'hang');
    expect(t).toBeLessThan(2);
    for (let more = 0; more < 1; more += DT) human.cling(DT, VIEW, edge, 'hang');
    // Ses mains sont sur le bord : sa poitrine est au-dessous.
    expect(human.at().y - edge.y).toBeGreaterThan(0.2 * HUMAN_PX);
    expect(human.at().y - edge.y).toBeLessThan(0.7 * HUMAN_PX);
    human.release();
    for (let more = 0; more < 4; more += DT) human.live(DT, VIEW, {});
    expect(isStanding(human)).toBe(true);
  });

  it('une figure l’avance de ce qu’elle annonce, dans la fenêtre', () => {
    const human = new Human({ x: 300, y: 700 }, 1);
    for (let t = 0; t < 4; t += DT) human.live(DT, VIEW, {});
    const from = human.at().x;
    human.start('cartwheel', 1);
    for (let t = 0; !human.perform(DT, VIEW) && t < 5; t += DT) expect(human.at().y).toBeLessThan(VIEW.floor);
    expect((human.at().x - from) / travelOf('cartwheel')).toBeGreaterThan(0.7);
    expect((human.at().x - from) / travelOf('cartwheel')).toBeLessThan(1.3);
  });
});

describe('sauts et prises', () => {
  it('en pleine course, plonge haut et à plat, puis se reçoit sur ses pieds', () => {
    const human = new Human({ x: 200, y: 660 }, 1);
    for (let t = 0; t < 3; t += DT) human.live(DT, VIEW, {});
    for (let t = 0; t < 1; t += DT) human.live(DT, VIEW, { goal: 1500, run: true });
    const from = human.at();
    human.plunge(1, 400, 250);
    let [flat, top] = [0, from.y];
    for (let t = 0; t < 3; t += DT) {
      human.live(DT, VIEW, {});
      flat = Math.min(flat, human.frame().roll);
      top = Math.min(top, human.at().y);
    }
    expect(flat).toBeLessThan(-1.2);
    expect(from.y - top).toBeGreaterThan(200);
    expect(human.at().x - from.x).toBeGreaterThan(300);
    expect(Math.abs(human.frame().roll)).toBeLessThan(0.02);
    expect(isStanding(human)).toBe(true);
  });

  it('tend le poing jusqu’à la souris, puis le ramène', () => {
    const human = new Human({ x: 800, y: 660 }, 1);
    for (let t = 0; t < 4; t += DT) human.live(DT, VIEW, {});
    const mouse = { x: human.at().x + 35, y: human.at().y - 10 };
    const wrist = () => {
      const m = human.frame().bones.subarray(16 * 7, 16 * 8);
      const [x = 0, y = 0, z = 0] = rig[7] ?? [];
      const at = (r: number) => (m[r] ?? 0) * x + (m[4 + r] ?? 0) * y + (m[8 + r] ?? 0) * z + (m[12 + r] ?? 0);
      return { x: human.at().x + at(0) * HUMAN_PX, y: human.at().y + (0.7 - at(1)) * HUMAN_PX, z: at(2) };
    };
    const rest = wrist();
    human.punch(mouse, 1);
    human.live(DT, VIEW, {});
    const out = wrist();
    expect(Math.hypot(out.x - mouse.x, out.y - mouse.y)).toBeLessThan(14);
    expect(out.z).toBeGreaterThan(rest.z + 0.12);
    for (let t = 0; t < 1.5; t += DT) human.live(DT, VIEW, {});
    expect(Math.hypot(wrist().x - rest.x, wrist().y - rest.y)).toBeLessThan(12);
  });

  it('posé plus haut que ses pieds, il se hisse d’un bond ; le sol disparu, il tombe', () => {
    const plate = { left: 600, right: 1100, floor: 640 };
    const human = new Human({ x: 800, y: 560 }, 1);
    for (let t = 0; t < 0.4; t += DT) human.carry({ ...human.at(), y: 560 }, DT, 'hang');
    human.release(human.feet().y - plate.floor);
    for (let t = 0; t < 4; t += DT) human.live(DT, plate, { goal: 5000 });
    expect(human.at().x).toBeLessThanOrEqual(plate.right + 1);
    expect(human.at().y).toBeLessThan(plate.floor - 0.6 * HUMAN_PX);
    human.live(DT, VIEW, {});
    expect(human.at().y).toBeLessThan(plate.floor);
    for (let t = 0; t < 4; t += DT) human.live(DT, VIEW, {});
    expect(human.at().y).toBeGreaterThan(plate.floor);
  });

  it('saute dans sa bulle : il monte au-dessus d’elle, puis y retombe', () => {
    const [from, home] = [
      { x: 700, y: 640 },
      { x: 400, y: 760 },
    ];
    const { seconds, at } = tossInto(from, home);
    expect(seconds).toBeLessThan(2.2);
    expect(at(home, 0).y).toBeCloseTo(from.y);
    expect(at(home, seconds).x).toBeCloseTo(home.x);
    expect(at(home, seconds).y).toBeCloseTo(home.y);
    const heights = Array.from({ length: 50 }, (_, i) => at(home, (i / 49) * seconds).y);
    expect(Math.min(...heights)).toBeLessThan(from.y - 150);
  });
});

describe('métamorphose', () => {
  it('grandit depuis la sphère sans que sa hauteur saute', () => {
    const human = new Human({ x: 400, y: VIEW.floor - 48 });
    let last = human.at().y;
    for (let t = 0; t < 7; t += DT) {
      human.grow(DT / 3.4);
      human.live(DT, VIEW, {});
      const { y } = human.at();
      expect(Math.abs(y - last)).toBeLessThan(8);
      last = y;
    }
    expect(human.grown()).toBe(1);
    expect(isStanding(human)).toBe(true);
  });
});

describe('phrases', () => {
  it('sont toutes différentes, avec les siennes, et ont le temps d’être lues', () => {
    const { FAREWELL, HUMAN_TALK, LANDED, NO_ENGINE, HUMAN_HOME, HANGING, SITTING, ON_PLATE, CHECKED, LEFT_HANGING, humanReadingSeconds } =
      phrases;
    const all = [
      FAREWELL,
      ...HUMAN_TALK,
      ...LANDED,
      ...NO_ENGINE,
      ...HUMAN_HOME,
      ...HANGING,
      ...SITTING,
      ...ON_PLATE,
      ...CHECKED,
      ...LEFT_HANGING,
    ];
    expect(new Set(all).size).toBe(all.length);
    expect(HUMAN_TALK).toContain('Alors, bizarre de parler d’égal à égal, hein ?');
    all.forEach((text) => expect(text.length / humanReadingSeconds(text), text).toBeLessThan(21));
  });
});
