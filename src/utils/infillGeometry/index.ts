import { CURVE_PATTERNS } from './curves';
import { LINE_PATTERNS } from './lines';
import { SURFACE_PATTERNS } from './surfaces';
import type { Pattern, Polyline } from './shared';

export { SIZE, type Polyline } from './shared';

const PATTERNS: Record<string, Pattern> = { ...LINE_PATTERNS, ...CURVE_PATTERNS, ...SURFACE_PATTERNS };

/** Schéma d'une couche d'un motif ; vide pour une clé inconnue. */
export const infillLayer = (key: string, layer: number, spacing: number): Polyline[] => PATTERNS[key]?.({ layer, spacing }) ?? [];
