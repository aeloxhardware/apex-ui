/**
 * Modèles pratiques du menu contextuel : les `.stl` de `src/assets/practical-models/`. En ajouter un = poser le fichier dans ce
 * dossier et son titre dans `practicalModelTitles.json` (`practicalModels.test.ts` refuse un modèle sans titre).
 */
import { emitApex, onApex } from '@/events/apexEvents';
import { boolPref } from './boolPref';
import titles from './practicalModelTitles.json';
import { parseStl, renderStlThumbnail } from './stlThumbnail';

const urls = import.meta.glob<string>('@/assets/practical-models/*.stl', { query: '?url', import: 'default', eager: true });
const TITLES: Record<string, string> = titles;

export interface PracticalModel {
  fileName: string;
  title: string;
  url: string;
}

export const PRACTICAL_MODELS: readonly PracticalModel[] = Object.entries(urls)
  .map(([path, url]) => {
    const fileName = path.slice(path.lastIndexOf('/') + 1);
    return { fileName, title: TITLES[fileName] ?? fileName.replace(/\.stl$/i, '').replace(/[_-]+/g, ' '), url };
  })
  .sort((a, b) => a.fileName.localeCompare(b.fileName, 'fr', { numeric: true, sensitivity: 'base' }));

/** Titres des modèles sous leurs images (« Apparence du menu ») : affichés tant que l'utilisateur ne les a pas masqués. */
export const practicalTitlesHidden = boolPref('apex-practical-titles-hidden');

/** Dessin à 160 px pour une image d'environ 80 px : net sur un écran dense. */
const THUMB_PX = 160;

// Les miniatures se dessinent l'une après l'autre, avec une pause entre deux pour laisser respirer l'interface ; une fois
// dessinée, l'image est gardée (ouvrir le menu une deuxième fois est instantané).
const thumbnails = new Map<string, Promise<string>>();
let queue: Promise<unknown> = Promise.resolve();

async function draw(model: PracticalModel): Promise<string> {
  const triangles = parseStl(await (await fetch(model.url)).arrayBuffer());
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = THUMB_PX;
  renderStlThumbnail(triangles, canvas);
  return canvas.toDataURL('image/png');
}

/** Image du modèle (adresse `data:`), dessinée à la première demande. */
export function practicalThumbnail(model: PracticalModel): Promise<string> {
  const known = thumbnails.get(model.url);
  if (known) return known;
  const image = queue.then(() => draw(model));
  queue = image.then(
    () => new Promise((resolve) => setTimeout(resolve, 0)),
    () => thumbnails.delete(model.url),
  );
  thumbnails.set(model.url, image);
  return image;
}

/** Lance le dessin des images sans attendre que la bibliothèque s'affiche (à l'ouverture du menu). */
export const prewarmPracticalModels = () =>
  PRACTICAL_MODELS.forEach((model) => void practicalThumbnail(model).catch((): void => undefined));

/** « test_x », x = plus petit numéro libre. */
export function nextTestName(taken: ReadonlySet<string>): string {
  let n = 1;
  while (taken.has(`test_${n}`)) n++;
  return `test_${n}`;
}

/** Noms donnés à des modèles dont l'import n'est pas fini : deux clics de suite ne prennent pas le même. */
const pending = new Set<string>();

/** Pose le modèle sur le plateau, sous un nom libre. */
export async function addPracticalModel(model: PracticalModel) {
  const taken = new Set(pending);
  emitApex('apex-model-names', { reply: (names) => names.forEach((name) => taken.add(name)) });
  const name = nextTestName(taken);
  pending.add(name);
  try {
    const file = new File([await (await fetch(model.url)).arrayBuffer()], name, { type: 'model/stl' });
    const off = onApex('apex-import-model-settled', () => {
      pending.delete(name);
      off();
    });
    emitApex('apex-import-model', file);
  } catch (error) {
    pending.delete(name);
    console.error(`Échec du chargement du modèle : ${model.fileName}.`, error);
  }
}
