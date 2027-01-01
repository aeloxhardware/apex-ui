import { emitApex } from '@/events/apexEvents';
import { toModelFiles } from './modelFormats';
// Formats acceptés par l'import de modèles (sélecteurs de fichier, dépôt, Viewport3D `onImportModel`).
export const MODEL_FILE_EXT = /\.(stl|glb|gltf|obj|amf|zip)$/i;
// Garde-fou : un import qui n'aboutit jamais ne doit pas bloquer les fichiers suivants.
const MODEL_IMPORT_TIMEOUT_MS = 30000;

/** Fichiers prêts pour la scène (OBJ, AMF, 3MF et archives convertis) ; un fichier illisible est signalé, les autres continuent. */
async function readable(files: File[]): Promise<File[]> {
  const ready: File[] = [];
  for (const file of files) {
    try {
      ready.push(...(await toModelFiles(file)));
    } catch (err) {
      console.error(`Échec de l'import du modèle : ${file.name}.`, err);
    }
  }
  return ready;
}

/**
 * Importe les modèles un par un : `onImportModel` choisit l'emplacement libre du plateau
 * APRÈS avoir chargé le fichier (asynchrone), donc deux imports lancés ensemble se poseraient au
 * même endroit. On attend sa fin (`apex-import-model-settled`, succès ou échec) avant le suivant.
 */
export async function importModelsOneByOne(files: File[]) {
  for (const file of await readable(files)) {
    await new Promise<void>((resolve) => {
      const done = () => {
        window.clearTimeout(timer);
        window.removeEventListener('apex-import-model-settled', done);
        resolve();
      };
      const timer = window.setTimeout(done, MODEL_IMPORT_TIMEOUT_MS);
      window.addEventListener('apex-import-model-settled', done);
      emitApex('apex-import-model', file);
    });
  }
}

/** Ouvre le sélecteur de fichiers et importe les modèles choisis. L'élément est neuf à chaque fois : le même fichier peut être repris. */
function pickModels(accept: string) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.multiple = true;
  input.onchange = () => {
    if (input.files?.length) void importModelsOneByOne(Array.from(input.files));
  };
  input.click();
}

export const pickAndImportModels = () => pickModels('.stl,.glb,.gltf');
/** Formats convertis en STL à l'import. Un 3MF ajoute ses modèles au plateau, sans remplacer le projet. */
export const pickAndImportOtherFormats = () => pickModels('.obj,.amf,.3mf');
export const pickAndImportArchive = () => pickModels('.zip');
