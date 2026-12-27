import { DEFAULT_PRINTER_PROFILE, machineFacts, PLATE_RADIUS_MM } from '@/utils/machineProfile';
import type { PlateSize } from './plateGeometry';

/** Taille du plateau et hauteur d'impression, lues dans le profil. */
export const PLATE_SIZE: PlateSize = (() => {
  const [width, depth] = machineFacts(DEFAULT_PRINTER_PROFILE).plateSizeMm ?? [2 * PLATE_RADIUS_MM, 2 * PLATE_RADIUS_MM];
  const height = Number((DEFAULT_PRINTER_PROFILE as { printable_height?: unknown }).printable_height);
  return { width, depth, height: height > 0 ? height : width };
})();
