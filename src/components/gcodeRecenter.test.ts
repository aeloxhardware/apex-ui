import { describe, expect, it } from 'vitest';
import { parseGCode } from './gcodeParse';
import { APEX_SIGNATURE_LINE } from '@/utils/apexSignature';
import { findOffPlate, recenterGCode, type PlateOutline } from '@/utils/gcodeRecenter';

const PLATE: PlateOutline = { width: 200, depth: 200 };

/** Plateau 0..200 (centre 100,100) ; purge au bord, pièce de 20 mm posée à X 290..310. */
const file = (approach: string[]) =>
  [
    '; printable_area = 0x0,200x0,200x200,0x200',
    'G90',
    'M83',
    'G1 X5 Y5 F3000',
    'G1 X5 Y60 E2',
    ...approach,
    ';TYPE:Outer wall',
    'G1 X310 Y90 E1',
    'G1 X310 Y110 E1',
    'G1 X290 Y110 E1',
    'G1 X290 Y90 E1',
    'G1 Z10',
    'G1 X0 Y200',
  ].join('\n');

function recentred(text: string) {
  const parsed = parseGCode(text);
  const report = findOffPlate(parsed, PLATE);
  if (report?.kind !== 'movable') throw new Error('pièce non détectée hors plateau');
  const result = recenterGCode(text, parsed, report.dx, report.dy);
  if (result.ok === false) throw new Error(result.error);
  return { report, text: result.text };
}

describe('recentrage d’un G-code hors plateau', () => {
  it('détecte la pièce et la ramène au centre, sans toucher la purge ni le rangement', () => {
    const { report, text } = recentred(file(['G1 X290 Y90']));
    expect(report.dx).toBeCloseTo(-200);
    expect(report.dy).toBeCloseTo(0);
    expect(report.stillOutside).toBe(false);
    expect(text).toContain('G1 X5 Y60 E2');
    expect(text).toContain('G1 X90.000 Y90.000\n');
    expect(text).toContain('G1 X110.000 Y90.000 E1');
    expect(text).toContain('G1 X0 Y200');
    expect(findOffPlate(parseGCode(text), PLATE)).toBeNull();
  });

  it('insère une approche quand le dépôt part directement de la purge', () => {
    const { text } = recentred(file([]));
    expect(text).toMatch(/G0 X-?[\d.]+ Y60\.000 ; apex: recentrage\n/);
  });

  it('ne signale rien quand la pièce est sur le plateau', () => {
    const text = 'G90\nM83\nG1 X-10 Y0\nG1 X10 Y0 E1\n; printable_area = 0x0,0x0';
    expect(findOffPlate(parseGCode(text), PLATE)).toBeNull();
  });

  it('refuse un fichier qui redéfinit l’origine pendant l’impression', () => {
    const text = file(['G1 X290 Y90']).replace('G1 X290 Y110 E1', 'G92 X0 Y0\nG1 X290 Y110 E1');
    expect(recenterGCode(text, parseGCode(text), -10, 0).ok).toBe(false);
  });

  it('ramène un G-code XYZAB, tête inclinée comprise', () => {
    const machine = {
      machine: 'apex-xyzab',
      axes: [
        { letter: 'A', axis: [1, 0, 0] },
        { letter: 'B', axis: [0, 1, 0] },
      ],
      conventions: { pivot_to_tip: 46 },
    };
    const text = [
      APEX_SIGNATURE_LINE,
      `; apex_kinematics_json ${JSON.stringify(machine)}`,
      'G90',
      'M83',
      'G1 X300 Y0 Z46 A0 B0 F3000',
      'G1 X320 Y0 Z46 A0 B0 E1',
      'G1 X320 Y20 Z46 A30 B0 E1',
    ].join('\n');
    const moved = recentred(text).text;
    expect(moved).toContain('A30 B0');
    expect(findOffPlate(parseGCode(moved), PLATE)).toBeNull();
  });
});
