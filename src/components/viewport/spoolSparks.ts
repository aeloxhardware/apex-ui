// Pluie d'étincelles qui accompagne la disparition de la bobine tombée sur le plateau : traits de lumière qui jaillissent
// d'elle, retombent et rebondissent sur le plateau.
import * as BABYLON from 'babylonjs';
import { SPOOL_MESH_PREFIX } from './spoolMesh';

const TEXTURE_PX = 64;

function glowTexture(scene: BABYLON.Scene): BABYLON.DynamicTexture {
  const texture = new BABYLON.DynamicTexture(`${SPOOL_MESH_PREFIX}Glow`, TEXTURE_PX, scene, false);
  const ctx = texture.getContext() as CanvasRenderingContext2D;
  const c = TEXTURE_PX / 2;
  const glow = ctx.createRadialGradient(c, c, 0, c, c, c);
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.35, 'rgba(255, 255, 255, 0.75)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, TEXTURE_PX, TEXTURE_PX);
  texture.hasAlpha = true;
  texture.update();
  return texture;
}

interface SparksInput {
  /** Centre de la bobine, suivi pendant l'émission. */
  center: BABYLON.Vector3;
  /** Distance au centre d'où partent les étincelles, relue à chaque image (la bobine rétrécit). */
  reach: () => number;
  radius: number;
  gravity: number;
  /** Hauteur du plateau (les étincelles y rebondissent). */
  floor: number;
  color: string;
}

const HOT = new BABYLON.Color3(1, 0.93, 0.75);
const AMBER = new BABYLON.Color3(1, 0.66, 0.22);

/** Étincelles lancées tout de suite ; `stop` coupe l'émission, et le système se libère quand la dernière s'éteint. */
export function burstSparks(scene: BABYLON.Scene, input: SparksInput) {
  const { center, radius, gravity, floor } = input;
  const sparks = new BABYLON.ParticleSystem(`${SPOOL_MESH_PREFIX}Sparks`, 600, scene);
  sparks.particleTexture = glowTexture(scene);
  sparks.emitter = center;
  sparks.updateSpeed = 1 / 60; // le temps des particules est alors en secondes
  sparks.emitRate = 480;
  sparks.minLifeTime = 0.55;
  sparks.maxLifeTime = 1.15;
  sparks.minSize = 0.06 * radius;
  sparks.maxSize = 0.14 * radius;
  sparks.minScaleY = 2.2;
  sparks.maxScaleY = 4.5;
  sparks.billboardMode = BABYLON.ParticleSystem.BILLBOARDMODE_STRETCHED;
  sparks.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;
  sparks.gravity = new BABYLON.Vector3(0, -gravity, 0);
  const tint = BABYLON.Color3.Lerp(BABYLON.Color3.FromHexString(input.color), AMBER, 0.45);
  const lit = (color: BABYLON.Color3, alpha: number) => BABYLON.Color4.FromColor3(color, alpha);
  // Blanches de chaleur à la naissance, puis ambre ou teintées par le filament ; elles ne s'éteignent qu'à la fin.
  sparks.addColorGradient(0, lit(HOT, 1));
  sparks.addColorGradient(0.3, lit(AMBER, 1), lit(tint, 1));
  sparks.addColorGradient(0.75, lit(AMBER, 0.85), lit(tint, 0.85));
  sparks.addColorGradient(1, lit(AMBER, 0), lit(tint, 0));

  const speed = Math.sqrt(gravity * radius);
  sparks.startPositionFunction = (_world, position) => {
    const angle = Math.random() * 2 * Math.PI;
    const lift = Math.random() * 2 - 1;
    const flat = Math.sqrt(1 - lift * lift) * input.reach();
    position.set(center.x + Math.cos(angle) * flat, center.y + lift * input.reach(), center.z + Math.sin(angle) * flat);
  };
  sparks.startDirectionFunction = (_world, direction) => {
    const angle = Math.random() * 2 * Math.PI;
    const wide = (0.3 + 1.3 * Math.random()) * speed;
    direction.set(Math.cos(angle) * wide, (1.4 + 2.2 * Math.random()) * speed, Math.sin(angle) * wide);
  };
  const move = sparks.updateFunction;
  sparks.updateFunction = (particles) => {
    move.call(sparks, particles);
    for (const spark of particles) {
      if (spark.position.y >= floor || spark.direction.y >= 0) continue;
      spark.position.y = floor;
      spark.direction.y *= -0.45;
      spark.direction.x *= 0.7;
      spark.direction.z *= 0.7;
    }
  };
  sparks.disposeOnStop = true;
  sparks.start();
  return sparks;
}
