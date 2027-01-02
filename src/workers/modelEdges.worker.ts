// Arêtes franches d'un maillage, hors du fil de l'interface : plusieurs secondes pour quelques millions de triangles.
import { extractFeatureChains } from '@/components/meshFeatureEdges';

/** Au-delà (deux millions de triangles), la mémoire nécessaire devient trop grande : le maillage reste sans arêtes. */
const MAX_INDICES = 6_000_000;

export interface EdgeRequest {
  id: number;
  positions: Float32Array;
  indices: Uint32Array;
  radius: number;
}
export interface EdgeReply {
  id: number;
  chains: number[][];
}

self.onmessage = ({ data }: MessageEvent<EdgeRequest>) => {
  const { id, positions, indices, radius } = data;
  if (indices.length > MAX_INDICES) console.warn(`Arêtes non tracées : maillage de ${indices.length / 3} triangles, trop grand.`);
  const reply: EdgeReply = { id, chains: extractFeatureChains(positions, indices, radius, MAX_INDICES) };
  self.postMessage(reply);
};
