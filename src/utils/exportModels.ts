// Export des modèles du plateau (menu Fichier › Exporter) : un STL pour tous, un STL par objet, ou un 3MF sans données propres à Apex.
import { emitApex } from '@/events/apexEvents';
import { buildPlateStl, type PlatePart } from './plateStl';
import { saveFile } from './saveFile';

export interface ModelGeometry {
  name: string;
  parts: PlatePart[];
}

/** Géométrie de tous les modèles du projet ; vide si la vue 3D n'est pas là. */
function allModels(): ModelGeometry[] {
  let models: ModelGeometry[] = [];
  emitApex('apex-read-models', { reply: (found) => (models = found) });
  return models;
}

const stem = (name: string) => name.replace(/\.(stl|glb|gltf|obj|amf|3mf)$/i, '');

/** Noms de fichier permis par Windows et tous différents (sans tenir compte de la casse). */
export function stlNames(names: readonly string[]): string[] {
  const taken = new Set<string>();
  return names.map((name) => {
    const base =
      stem(name)
        .replace(/[<>:"/\\|?*]/g, '_')
        .trim() || 'Objet';
    let candidate = base;
    for (let n = 2; taken.has(candidate.toLowerCase()); n++) candidate = `${base} (${n})`;
    taken.add(candidate.toLowerCase());
    return `${candidate}.stl`;
  });
}

export function exportSingleStl() {
  const models = allModels();
  const stl = buildPlateStl(models.flatMap((model) => model.parts));
  if (stl) saveFile(stl, `${stem(models[0]?.name ?? 'Projet')}.stl`, 'model/stl');
}

type DirectoryPicker = (options: { mode: 'readwrite' }) => Promise<FileSystemDirectoryHandle>;

/** Dossier choisi par l'utilisateur ; `null` s'il renonce. */
async function pickFolder(): Promise<FileSystemDirectoryHandle | null> {
  const pick = (window as unknown as { showDirectoryPicker?: DirectoryPicker }).showDirectoryPicker;
  if (!pick) throw new Error('Choix d’un dossier indisponible ici.');
  try {
    return await pick.call(window, { mode: 'readwrite' });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null;
    throw err;
  }
}

const exists = (folder: FileSystemDirectoryHandle, name: string) =>
  folder.getFileHandle(name).then(
    () => true,
    () => false,
  );

/** Premier nom libre du dossier : un fichier déjà là n'est jamais écrasé. */
async function freeName(folder: FileSystemDirectoryHandle, name: string): Promise<string> {
  let candidate = name;
  for (let n = 2; await exists(folder, candidate); n++) candidate = name.replace(/\.stl$/, ` (${n}).stl`);
  return candidate;
}

export async function exportEachStl() {
  const models = allModels();
  const folder = models.length > 0 ? await pickFolder() : null;
  if (!folder) return;
  const names = stlNames(models.map((model) => model.name));
  for (const [i, model] of models.entries()) {
    const stl = buildPlateStl(model.parts);
    if (!stl) continue;
    const handle = await folder.getFileHandle(await freeName(folder, names[i] ?? 'Objet.stl'), { create: true });
    const stream = await handle.createWritable();
    await stream.write(stl as unknown as FileSystemWriteChunkType);
    await stream.close();
  }
}

export async function exportGenericThreeMf() {
  let building: Promise<Uint8Array | null> | undefined;
  let name: string | undefined;
  emitApex('apex-export-plate-3mf', { resolve: (bytes, first) => ([building, name] = [bytes, first]) });
  const bytes = await building;
  if (bytes) saveFile(bytes, `${stem(name ?? 'Projet')}.3mf`, 'model/3mf');
}
