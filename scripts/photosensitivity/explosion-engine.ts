// Ce que la mesure des éclairs prend au vrai moteur d'explosion (cf. explosion.cjs).
export { simulateBlast } from '../../src/components/ams/explosion/blastSimulation';
export { createExplosionRenderer } from '../../src/components/ams/explosion/explosionRenderer';
export {
  BLAST_S,
  frameBlast,
  HURRY_S,
  IGNITION_GAP_S,
  outlived,
  PULL_S,
  SETTLED_S,
} from '../../src/components/ams/explosion/explosionTimeline';
