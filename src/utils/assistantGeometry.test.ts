import { describe, expect, it } from 'vitest';
import { Axis, Quaternion, Vector3 } from 'babylonjs';
import { rotationFor, towardVector, type ViewFrame } from './assistantGeometry';

/** Vue de face d'Apex : la caméra est du côté +Z et regarde vers -Z ; la droite de l'écran est -X. */
const front: ViewFrame = { forward: new Vector3(0, 0, -1), right: new Vector3(-1, 0, 0), up: new Vector3(0, 1, 0) };
const back: ViewFrame = { forward: new Vector3(0, 0, 1), right: new Vector3(1, 0, 0), up: new Vector3(0, 1, 0) };

const turned = (point: Vector3, r: { axis: Vector3; angle: number } | null): Vector3 => {
  if (!r) throw new Error('rotation attendue');
  return point.applyRotationQuaternion(Quaternion.RotationAxis(r.axis, r.angle));
};

describe('géométrie des ordres', () => {
  it('« vers moi » amène le haut de la pièce vers la caméra, de quelque côté qu’on regarde', () => {
    expect(turned(Axis.Y, rotationFor('x', 90, 'me', front)).z).toBeCloseTo(1);
    expect(turned(Axis.Y, rotationFor('x', 90, 'me', back)).z).toBeCloseTo(-1);
    expect(turned(Axis.Y, rotationFor('x', 90, 'away', front)).z).toBeCloseTo(-1);
  });

  it('« à gauche » autour de la verticale emmène la face avant à la gauche de l’écran', () => {
    expect(turned(new Vector3(0, 0, 1), rotationFor('z', 90, 'left', front)).x).toBeCloseTo(1);
  });

  it('refuse de deviner quand le mot n’a pas de sens pour l’axe', () => {
    expect(rotationFor('y', 90, 'me', front)).toBeNull();
    expect(rotationFor('z', 90, 'me', front)).toBeNull();
  });

  it('sans axe, bascule autour de l’axe horizontal de l’écran', () => {
    expect(turned(Axis.Y, rotationFor('', 90, 'me', front)).z).toBeCloseTo(1);
  });

  it('vue de dessus : « vers moi » est le bas de l’écran', () => {
    const top: ViewFrame = { forward: new Vector3(0, -1, 0), right: new Vector3(-1, 0, 0), up: new Vector3(0, 0, -1) };
    expect(towardVector('me', top)?.z).toBeCloseTo(1);
  });
});
