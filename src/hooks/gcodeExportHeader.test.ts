import { describe, expect, it } from 'vitest';
import { writeApexHeader } from '@/utils/apexHeader';
import { currentGCodeText, type GCodeSession } from './gcodePreviewSession';

const BODY = 'G1 X1 Y1\nG1 X2 Y2\n';

/** Session minimale : un G-code ouvert, jamais analysé (le texte est rendu tel quel). */
const sessionOf = (text: string) =>
  ({ currentRef: { current: { name: 'a.gcode', text } }, parsedRef: { current: null } }) as unknown as GCodeSession;

describe('currentGCodeText : case « Chiffrage multiniveau des headers »', () => {
  it("garde le bloc d'en-tête chiffré par défaut et quand la case est cochée", async () => {
    const text = await writeApexHeader(BODY, { format: 1, sliced: true });
    expect(await currentGCodeText(sessionOf(text))).toBe(text);
    expect(await currentGCodeText(sessionOf(text), { encryptHeader: true })).toBe(text);
  });

  it('retire tout le bloc quand la case est décochée, les commandes restent', async () => {
    const text = await writeApexHeader(BODY, { format: 1, sliced: true });
    const plain = await currentGCodeText(sessionOf(text), { encryptHeader: false });
    expect(plain).not.toContain('apex_block_begin');
    expect(plain).not.toContain('apex_data');
    expect(plain?.trim()).toBe(BODY.trim());
  });
});
