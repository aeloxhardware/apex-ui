/** G-code rangé dans un projet .3mf (`Metadata/plate_1.gcode`, comme Orca) : lecture et affichage à l'ouverture. */
import JSZip from 'jszip';
import { emitApex } from '@/events/apexEvents';

const GCODE_PATH = 'Metadata/plate_1.gcode';
const KNOWN_EXT = /\.(gcode|gco|g|ngc)$/i;

/** Le G-code du projet, sous son nom d'origine ; null s'il n'en contient pas. */
export async function readProjectGCode(bytes: Uint8Array, fallbackName: string): Promise<File | null> {
  const zip = await JSZip.loadAsync(bytes);
  const text = await zip.file(GCODE_PATH)?.async('string');
  if (!text) return null;
  const stored = (await zip.file(`${GCODE_PATH}.name`)?.async('string'))?.trim() || fallbackName;
  return new File([text], KNOWN_EXT.test(stored) ? stored : `${stored}.gcode`, { type: 'text/plain' });
}

/** Remplace le G-code affiché par celui du projet (null : il est seulement retiré). Faux si le fichier n'a pas pu être lu. */
export function showProjectGCode(file: File | null): Promise<boolean> {
  return new Promise((resolve) => {
    const detail = { file, handled: false, done: resolve };
    emitApex('apex-project-gcode', detail);
    if (!detail.handled) resolve(file === null);
  });
}
