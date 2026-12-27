import { useSyncExternalStore } from 'react';
import type { GCodeMove } from '@/components/gcodeTypes';
import { onApex } from '@/events/apexEvents';
import type { BandData } from './bandModel';

/**
 * Dernier fichier affiché, gardé au niveau du module (comme HeadAxisValues) : la bande peut être montée bien
 * après `apex-gcode-loaded`. La position de lecture, elle, vient de `useGCodePreview`.
 */

export type BandFile = BandData & { moves: GCodeMove[] };

let file: BandFile | null = null;
const listeners = new Set<() => void>();

function setFile(next: BandFile | null) {
  file = next;
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  onApex('apex-new-project', () => setFile(null));
  onApex('apex-gcode-loaded', ({ parsed }) => {
    setFile(parsed && parsed.moves.length > 0 ? { kind: parsed.kind, moves: parsed.moves, layerIndex: parsed.layerIndex } : null);
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useBandFile = () => useSyncExternalStore(subscribe, () => file);
