import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

interface Health {
  now: number;
  ready: boolean;
  startedAt: number;
  pongAt: number;
  memoryMb: number;
}
const { LIMITS, deathReason, restartBudget, coverBounds } = createRequire(import.meta.url)('./curtain-limits.cjs') as {
  LIMITS: Record<string, number>;
  deathReason: (health: Health) => string | null;
  restartBudget: (previous: number[], now: number) => { allowed: boolean; restarts: number[] };
  coverBounds: (content: object, top: number, zoom: number, bottom?: number) => object;
};

const healthy: Health = { now: 100000, ready: true, startedAt: 0, pongAt: 99800, memoryMb: 150 };

describe('limites du processus du rideau', () => {
  it('tue un processus muet, trop lourd ou qui ne démarre pas', () => {
    expect(deathReason(healthy)).toBeNull();
    expect(deathReason({ ...healthy, pongAt: 90000 })).not.toBeNull();
    expect(deathReason({ ...healthy, memoryMb: 900 })).not.toBeNull();
    expect(deathReason({ ...healthy, ready: false })).not.toBeNull();
  });

  it('cesse de le relancer après trois morts en une minute', () => {
    expect(restartBudget([1000, 2000], 3000).allowed).toBe(true);
    expect(restartBudget([1000, 2000, 3000], 4000).allowed).toBe(false);
    expect(restartBudget([1000, 2000, 3000], 70000).allowed).toBe(true);
  });

  it('couvre la fenêtre sous les barres du haut', () => {
    const content = { x: 10, y: 20, width: 1600, height: 900 };
    expect(coverBounds(content, 78, 1)).toEqual({ x: 10, y: 98, width: 1600, height: 822 });
  });

  it('laisse visibles les bandeaux du bas', () => {
    const content = { x: 0, y: 0, width: 1600, height: 900 };
    expect(coverBounds(content, 110, 1, 34)).toEqual({ x: 0, y: 110, width: 1600, height: 756 });
  });

  // Identiques au pixel près : un seul code dessine les tuiles des deux rideaux.
  it('dessine le rideau à part avec le code du rideau de la page', () => {
    expect(readFileSync('electron/curtain-page.mjs', 'utf8')).toContain("from './veil/tiles.mjs'");
    expect(readFileSync('src/utils/veilTimeline.ts', 'utf8')).toContain("from '../../electron/veil/tiles.mjs'");
  });
});
