import { describe, expect, it } from 'vitest';
import { parseGCode, toolAxisAt } from './gcodeParse';
import { APEX_SIGNATURE_LINE } from '@/utils/apexSignature';

// En-tête tel que l'écrit le moteur (file_io/gcode_xyzab.py) : A autour de X, B autour de Y, pivot à 40 mm.
const HEADER =
  '; apex_kinematics_json {"schema":"apex-kinematics/1","machine":"apex-xyzab","axes":[' +
  '{"letter":"X","type":"linear","axis":[1,0,0]},{"letter":"A","type":"rotary","axis":[1.0,0.0,0.0]},' +
  '{"letter":"B","type":"rotary","axis":[0.0,1.0,0.0]}],"conventions":{"pivot_to_tip":40.0}}';

const L = 40;
const s = Math.sin((30 * Math.PI) / 180),
  c = Math.cos((30 * Math.PI) / 180);

const body = [
  'G21',
  'G90',
  'M82',
  'G92 E0',
  // Buse verticale : pivot 40 mm au-dessus de la pointe (10, 5, 0.2).
  `G01 X10.0000 Y5.0000 Z${(0.2 + L).toFixed(4)} A0.0000 B0.0000 C0.0000 E0.0000 F1800.0000`,
  `G01 X20.0000 Y5.0000 Z${(0.2 + L).toFixed(4)} A0.0000 B0.0000 C0.0000 E0.5000 F1800.0000`,
  // B = 30 : axe pointe -> pivot (sin 30, 0, cos 30) ; pointe (20, 5, 0.4).
  `G01 X${(20 + L * s).toFixed(4)} Y5.0000 Z${(0.4 + L * c).toFixed(4)} A0.0000 B30.0000 C0.0000 E1.0000 F1800.0000`,
].join('\n');

describe('G-code de la machine XYZAB du moteur', () => {
  const parsed = parseGCode(`${APEX_SIGNATURE_LINE}\n${HEADER}\n${body}`);

  it('relit la pointe, pas le pivot, et traite le fichier comme orienté outil', () => {
    expect(parsed.kind).toBe('cartesian');
    expect(parsed.toolOriented).toBe(true);
    const last = parsed.moves[parsed.moves.length - 1];
    expect(last.x).toBeCloseTo(20, 3);
    expect(last.y).toBeCloseTo(5, 3);
    expect(last.z).toBeCloseTo(0.4, 3);
    expect(parsed.moves.every((m) => m.z < 1)).toBe(true);
  });

  it("donne l'axe de l'outil : vertical, puis penché de 30° vers +X", () => {
    const out = { x: 0, y: 0, z: 0 };
    toolAxisAt(parsed.moves, 1, out);
    expect(out.z).toBeCloseTo(1, 6);
    toolAxisAt(parsed.moves, parsed.moves.length - 1, out);
    expect(out.x).toBeCloseTo(s, 4);
    expect(out.z).toBeCloseTo(c, 4);
  });
});

describe('contours en l’air', () => {
  // Une passe de lissage non planaire, puis une paroi à 5 mm du plateau sans rien à la verticale dessous.
  const lines = [
    'G21',
    'G90',
    'M82',
    'G92 E0',
    ';TYPE:Nonplanar top solid infill',
    'G01 X0 Y0 Z40.2 A0 B0 C0 E0 F1800',
    'G01 X10 Y0 Z40.2 A0 B0 C0 E0.5 F1800',
    'G01 X50 Y0 Z45 A0 B0 C0 E0.5 F1800',
    ';TYPE:WALL-OUTER',
    'G01 X60 Y0 Z45 A0 B0 C0 E1 F1800',
  ].join('\n');

  it('jamais sur un G-code Apex : ses parois penchées s’appuient dans l’axe de la buse', () => {
    const parsed = parseGCode(`${APEX_SIGNATURE_LINE}\n${HEADER}\n${lines}`);
    expect(parsed.moves.some((m) => m.type === 'nonplanarTopSurface')).toBe(true);
    expect(parsed.airContours).toHaveLength(0);
    expect(parsed.moves[parsed.moves.length - 1].type).toBe('outerWall');
  });

  it('toujours détectés sur les autres fichiers non planaires', () => {
    expect(parseGCode(lines).airContours).toHaveLength(2);
  });
});
