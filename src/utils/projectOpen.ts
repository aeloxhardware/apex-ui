/**
 * Ouverture d'un projet 3MF sur le plateau : chaque objet du fichier est converti en STL (repère de l'imprimante, voir `printerStlBytes`) puis
 * importé comme n'importe quel modèle, l'un après l'autre, une fois Préparation affichée (le viewport, préchargé au
 * démarrage, reste monté mais invisible sur l'Accueil). La position d'origine n'est pas reprise : chaque objet prend la première place libre du plateau.
 */
import { emitApex, onApex } from '@/events/apexEvents';
import { importModelsOneByOne } from '@/utils/importModels';
import { setCurrentProjectPath } from '@/utils/projectSave';
import { isViewportReady } from '@/utils/viewportReadiness';
import { readThreeMf, printerStlBytes } from '@/utils/threeMfRead';

export const PROJECT_FILE_EXT = /\.3mf$/i;
/** Garde-fou : le viewport qui ne répond pas ne doit pas bloquer l'ouverture indéfiniment. */
const VIEWPORT_TIMEOUT_MS = 8000;

const safeName = (name: string) => name.replace(/[^\p{L}\p{N} _.-]/gu, '_').slice(0, 80) || 'Modèle';

function viewportReady(): { ready: Promise<void>; cancel: () => void } {
  // Viewport préchargé au démarrage (il reste monté sur l'Accueil) : pas d'événement à attendre, sinon 8 s de garde-fou perdues.
  if (isViewportReady()) return { ready: Promise.resolve(), cancel: () => undefined };
  let off: () => void = () => undefined;
  let timer = 0;
  const ready = new Promise<void>((resolve) => {
    off = onApex('apex-viewport-ready', () => resolve());
    timer = window.setTimeout(resolve, VIEWPORT_TIMEOUT_MS);
  });
  return { ready, cancel: () => (off(), window.clearTimeout(timer)) };
}

/** Annonce l'étape en cours et laisse le navigateur peindre la barre avant le traitement long qui suit. */
async function step(label: string, value: number) {
  emitApex('apex-project-opening', { label, value });
  await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

/** Ouvre Préparation et y pose les objets du projet, avec une barre « Lecture du projet… ». Renvoie leur nombre (0 : fichier sans modèle). */
export async function openProjectOnPlate(bytes: Uint8Array, fileName: string, filePath: string | null = null): Promise<number> {
  try {
    const base = fileName.replace(/.3mf$/i, '');
    await step('Lecture du projet…', 0.1);
    const meshes = await readThreeMf(bytes, base);
    if (meshes.length === 0) return 0;
    await step('Préparation des modèles…', 0.4);
    const files = meshes.map((mesh) => new File([printerStlBytes(mesh)], `${safeName(mesh.name)}.stl`, { type: 'model/stl' }));
    const viewport = viewportReady();
    await step('Ouverture de la Préparation…', 0.55);
    emitApex('apex-go-prepare');
    await viewport.ready;
    viewport.cancel();
    await step('Mise en place sur le plateau…', 0.7);
    await importModelsOneByOne(files);
    // Le fichier ouvert devient le projet en cours : Ctrl+S le réécrit.
    setCurrentProjectPath(filePath);
    return files.length;
  } finally {
    emitApex('apex-project-opening', null);
  }
}
