/**
 * Projet en cours : suivi des modifications et enregistrement. Un projet s'enregistre en un seul fichier 3MF (modèles
 * du plateau + G-code) dans le répertoire dédié d'Apex (Documents/Apex/Projets, cf. electron/main.cjs). L'application
 * s'en sert avant de se fermer (components/ShutdownSequence.tsx) et pour le bouton « Enregistrer le projet ».
 */
import { emitApex } from '@/events/apexEvents';
import { stashPeekBytes, stashPeekText } from '@/utils/spaceStash';
import { buildThreeMf } from '@/utils/threeMf';

/** Clé de la réserve où le viewport dépose le projet en 3MF quand il est démonté (cf. viewportModelStash.ts). */
export const PROJECT_3MF_KEY = 'plate-3mf';
/** Nom du premier modèle importé, déposé avec la copie 3MF (le viewport démonté ne peut plus le dire). */
export const PROJECT_NAME_KEY = 'plate-3mf-name';

let dirty = false;

/** Un modèle, un G-code produit ou une modification d'édition : le projet n'est plus celui qui est enregistré. */
export function markProjectDirty() {
  dirty = true;
}
export const isProjectDirty = () => dirty;

type GCodeProvider = () => Promise<{ name: string; text: string } | null>;
let gcodeProvider: GCodeProvider | null = null;

/** Le G-code ouvert, tel qu'il serait exporté (modifications comprises) ; un seul fournisseur à la fois. */
export function setProjectGCodeProvider(provider: GCodeProvider | null) {
  gcodeProvider = provider;
}

/**
 * Plateau en 3MF : par le viewport s'il est monté, sinon par la copie déposée à son démontage. Le nom du premier modèle
 * est connu tout de suite (le viewport le donne en même temps que la promesse des octets) : la boîte « Enregistrer
 * sous » n'a pas à attendre la construction du 3MF.
 */
function startPlate(): { liveName: string | undefined; result: Promise<{ bytes: Uint8Array | null; firstModel: string | undefined }> } {
  let live: Promise<Uint8Array | null> | undefined;
  let liveName: string | undefined;
  emitApex('apex-export-plate-3mf', {
    resolve: (bytes, name) => {
      live = bytes;
      liveName = name;
    },
  });
  const result = live
    ? live.then((bytes) => ({ bytes, firstModel: liveName }))
    : (async () => ({ bytes: await stashPeekBytes(PROJECT_3MF_KEY), firstModel: (await stashPeekText(PROJECT_NAME_KEY)) ?? undefined }))();
  return { liveName, result };
}

/** Fichier du projet ouvert (ou déjà enregistré) : Ctrl+S le réécrit au lieu d'en créer un autre. */
let currentPath: string | null = null;
export const setCurrentProjectPath = (path: string | null) => {
  currentPath = path;
  emitApex('apex-project-path', { path });
};
export const getCurrentProjectPath = () => currentPath;

const withoutExtension = (name: string) => name.replace(/\.[^.]+$/, '');

export interface SavedProject {
  path: string;
}

/**
 * Enregistre le projet. Renvoie null s'il n'y a rien à enregistrer ou hors application de bureau (pas de
 * répertoire dédié) ; l'état « modifié » n'est levé qu'après une écriture réussie.
 */
export async function saveProject(): Promise<SavedProject | null> {
  const desktop = window.apexDesktop;
  if (!desktop?.saveProject) return null;
  const bytes = await projectBytes();
  if (!bytes) return null;
  const saved = currentPath && desktop.saveProjectTo ? await rewriteCurrent(desktop, bytes) : await desktop.saveProject(bytes);
  dirty = false;
  return saved;
}

/** Réécrit le fichier du projet ouvert ; si ce fichier a disparu, enregistre un nouveau fichier dans le répertoire dédié. */
async function rewriteCurrent(desktop: NonNullable<Window['apexDesktop']>, project: { name: string; bytes: Uint8Array }): Promise<SavedProject> {
  try {
    return await (desktop.saveProjectTo as NonNullable<typeof desktop.saveProjectTo>)({ path: currentPath ?? '', bytes: project.bytes });
  } catch {
    setCurrentProjectPath(null);
    return (desktop.saveProject as NonNullable<typeof desktop.saveProject>)(project);
  }
}

export type SaveProjectAsResult = 'saved' | 'canceled' | 'empty';

/**
 * Enregistre le projet par la boîte « Enregistrer sous » (Ctrl+S, bouton « Enregistrer le projet ») : nom et dossier au
 * choix, .3mf seulement, aucune option. Contrairement à `saveProject` (silencieux, avant fermeture), l'utilisateur
 * garde la main ; l'annulation laisse le projet « modifié ».
 */
export async function saveProjectAs(): Promise<SaveProjectAsResult> {
  const desktop = window.apexDesktop;
  if (!desktop?.saveProjectBegin || !desktop.saveProjectCommit) return 'empty';
  // La boîte s'ouvre d'abord (moins de 0,1 s après le raccourci) ; le 3MF se construit pendant qu'elle est affichée.
  const plate = startPlate();
  const asked = desktop.saveProjectBegin({ name: plate.liveName ? withoutExtension(plate.liveName) : 'Projet' });
  const building = buildProject(plate.result);
  building.catch(() => undefined); // l'erreur est relevée plus bas ; pas de rejet non traité si la boîte est annulée
  const answer = await asked;
  if (answer.canceled) return 'canceled';
  const project = await building;
  if (!project) return 'empty';
  const saved = await desktop.saveProjectCommit({ bytes: project.bytes });
  setCurrentProjectPath(saved.path);
  dirty = false;
  return 'saved';
}

/** Réécrit le fichier du projet ouvert, sans boîte. Faux s'il n'y en a pas (ou plus) : l'appelant propose « Enregistrer sous ». */
async function rewriteOpenProject(): Promise<boolean> {
  const desktop = window.apexDesktop;
  if (!currentPath || !desktop?.saveProjectTo) return false;
  const project = await projectBytes();
  if (!project) return false;
  try {
    await desktop.saveProjectTo({ path: currentPath, bytes: project.bytes });
    dirty = false;
    return true;
  } catch {
    setCurrentProjectPath(null);
    return false;
  }
}

/** Action de l'utilisateur (Ctrl+S, bouton « Enregistrer le projet ») : le projet ouvert est réécrit sur place, sinon la boîte ; erreurs à la console. */
let interactiveSave: Promise<void> | null = null;

/** Un seul enregistrement interactif à la fois : un second Ctrl+S (ou un second écouteur) pendant qu'un premier est en cours ne rouvre pas de boîte. */
export function saveProjectInteractive(): Promise<void> {
  interactiveSave ??= runInteractiveSave().finally(() => {
    interactiveSave = null;
  });
  return interactiveSave;
}

async function runInteractiveSave(): Promise<void> {
  try {
    // Projet existant : on l'écrase, sans boîte. Sinon (ou si son fichier a disparu), « Enregistrer sous ».
    if (await rewriteOpenProject()) return;
    if ((await saveProjectAs()) === 'empty') console.warn('Rien à enregistrer.');
  } catch {
    console.error("L'enregistrement du projet a échoué.");
  }
}

/** Octets du .3mf à écrire et nom de base du fichier ; null s'il n'y a ni modèle ni G-code. */
const projectBytes = () => buildProject(startPlate().result);

async function buildProject(
  plateResult: Promise<{ bytes: Uint8Array | null; firstModel: string | undefined }>,
): Promise<{ name: string; bytes: Uint8Array } | null> {
  const { bytes: plate, firstModel } = await plateResult;
  const gcode = (await gcodeProvider?.().catch(() => null)) ?? null;
  if (!plate && !gcode) return null;
  // Le plateau arrive déjà en 3MF : on y ajoute le G-code plutôt que de le reconstruire.
  const bytes = plate ? await addGCode(plate, gcode) : await buildThreeMf({ parts: [], gcode });
  // Nom du projet : celui du premier modèle importé sur le plateau, à défaut celui du G-code.
  const name = firstModel ? withoutExtension(firstModel) : gcode ? withoutExtension(gcode.name) : 'Projet';
  return { name, bytes };
}

async function addGCode(threeMf: Uint8Array, gcode: { name: string; text: string } | null): Promise<Uint8Array> {
  if (!gcode) return threeMf;
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(threeMf);
  zip.file('Metadata/plate_1.gcode', gcode.text);
  zip.file('Metadata/plate_1.gcode.name', gcode.name);
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
