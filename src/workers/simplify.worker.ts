// Simplification d'un maillage hors du fil de l'interface : plusieurs secondes pour quelques centaines de milliers de triangles.
import { simplifyTriangles } from '@/utils/simplifyMesh';

self.onmessage = ({ data }: MessageEvent<{ tris: Float32Array; target: number }>) => {
  const result = Float32Array.from(simplifyTriangles(data.tris, data.target));
  self.postMessage(result, { transfer: [result.buffer] });
};
