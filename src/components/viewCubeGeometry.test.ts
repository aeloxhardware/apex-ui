import { describe, expect, it } from 'vitest';
import { gizmoDrawOrder, type GizmoAxis } from './viewCubeGeometry';

const axis = (key: string, label: string, dir: [number, number, number]): GizmoAxis => ({
  key,
  label,
  color: '#000',
  dir,
  alpha: 0,
  beta: 0,
});

const AXES: GizmoAxis[] = [
  axis('x+', 'X', [1, 0, 0]),
  axis('x-', '', [-1, 0, 0]),
  axis('z+', 'Z', [0, 1, 0]),
  axis('z-', '', [0, -1, 0]),
  axis('y+', 'Y', [0, 0, 1]),
  axis('y-', '', [0, 0, -1]),
];

describe('gizmoDrawOrder', () => {
  it("dessine le point opposé à la caméra en premier et l'axe visé en dernier", () => {
    // Caméra alignée sur X+ (mêmes angles que le clic sur le point X du ViewCube).
    const order = gizmoDrawOrder(AXES, 0, Math.PI / 2).map((p) => p.key);
    expect(order[0]).toBe('x-');
    expect(order[order.length - 1]).toBe('x+');
  });

  it('plateau vu de face : X part à droite, Z monte, Y s’enfonce', () => {
    const at = new Map(gizmoDrawOrder(AXES, -Math.PI / 2, Math.PI / 2).map((p) => [p.key, p]));
    expect(at.get('x+')?.sx).toBeGreaterThan(80);
    expect(at.get('z+')?.sy).toBeLessThan(20);
    expect(at.get('y+')?.depth).toBeLessThan(0);
  });

  it('dessine tout ce qui est derrière avant tout ce qui est devant', () => {
    const drawn = gizmoDrawOrder(AXES, 2.3, 1.2);
    const firstFront = drawn.findIndex((p) => p.depth > 0);
    expect(firstFront).toBeGreaterThan(0);
    expect(drawn.slice(firstFront).every((p) => p.depth > 0)).toBe(true);
  });

  it('trie du plus éloigné au plus proche', () => {
    const depths = gizmoDrawOrder(AXES, 1.1, 0.7).map((p) => p.depth);
    expect([...depths].sort((a, b) => a - b)).toEqual(depths);
  });
});
