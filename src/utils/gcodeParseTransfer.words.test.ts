import { describe, expect, it } from 'vitest';
import type { ParsedGCode } from '@/components/gcodeParse';
import { packParsedGCode, unpackParsedGCode } from './gcodeParseTransfer';

const move = { x: 0, y: 0, z: 0, b: 0, c: 0, extruding: true, type: 'outerWall' as const };

describe('transfert du worker : mots A et B', () => {
  it('les conserve, et ne les invente pas', async () => {
    const parsed = { moves: [{ ...move, wordA: -20, wordB: 30 }, move] } as unknown as ParsedGCode;
    const back = await unpackParsedGCode(packParsedGCode(parsed).payload);
    expect([back.moves[0]?.wordA, back.moves[0]?.wordB]).toEqual([-20, 30]);
    expect(back.moves[1]).not.toHaveProperty('wordA');
  });
});
