import { openProjectOnPlate, PROJECT_FILE_EXT } from './projectOpen';
import { singleFlight } from './singleFlight';

/** Pose un projet sur le plateau ; un échec est écrit dans la console, jamais levé. */
async function openProjectBytes(bytes: Uint8Array, fileName: string, filePath: string | null) {
  try {
    const count = await openProjectOnPlate(bytes, fileName, filePath);
    if (count === 0) console.warn(`Aucun modèle dans « ${fileName} ».`);
  } catch (error) {
    console.error('Ouverture du projet impossible :', error);
    console.error(`Le projet « ${fileName} » n'a pas pu être ouvert.`);
  }
}

/** Verrou unique : dès qu'un projet est en cours d'ouverture, tous les autres clics (carte, menu, import) sont ignorés. */
const projectGuard = singleFlight((job: () => Promise<void>) => job());

/** Ouvre un projet récent ; un fichier disparu entre-temps est signalé dans la console. */
export const openRecentProject = (project: { name: string; path: string }) =>
  void projectGuard(async () => {
    const bytes = await window.apexDesktop?.readProject?.(project.path).catch(() => console.error('Projet introuvable.'));
    if (bytes) await openProjectBytes(bytes, project.name, project.path);
  });

async function openPicked(file: File) {
  if (!PROJECT_FILE_EXT.test(file.name)) return console.warn('Choisissez un fichier .3mf.');
  await projectGuard(async () =>
    openProjectBytes(new Uint8Array(await file.arrayBuffer()), file.name, window.apexDesktop?.pathForFile?.(file) ?? null),
  );
}

/** Ouvre le sélecteur de fichiers puis le projet choisi : bouton de l'Accueil et menu Fichier. */
export function pickAndOpenProject() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.3mf';
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) void openPicked(file);
  };
  input.click();
}
