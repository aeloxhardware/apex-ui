/**
 * Paramètres du projet (auteur, licence, description, fichiers joints) : état partagé entre le panneau
 * « Paramètres du projet » et le reste de l'application. Pur (pas de React) : le panneau s'y abonne par
 * `useSyncExternalStore`. Toute modification marque le projet « modifié » (cf. projectSave.ts).
 * Limite connue : l'état vit le temps de la session, il n'est pas encore écrit dans le 3MF.
 */
import { markProjectDirty } from '@/utils/projectSave';

export type ProjectLicense =
  | 'none'
  | 'cc-by'
  | 'cc-by-sa'
  | 'cc-by-nc'
  | 'cc-by-nd'
  | 'cc-by-nc-sa'
  | 'cc-by-nc-nd'
  | 'cc0'
  | 'gpl'
  | 'reserved';

export interface ProjectLicenseOption {
  value: ProjectLicense;
  label: string;
}

/** Licences proposées, du plus ouvert au plus fermé. */
export const PROJECT_LICENSES: readonly ProjectLicenseOption[] = [
  { value: 'none', label: 'Non précisée' },
  { value: 'cc0', label: 'CC0 (domaine public)' },
  { value: 'cc-by', label: 'CC BY (attribution)' },
  { value: 'cc-by-sa', label: 'CC BY-SA (attribution, partage dans les mêmes conditions)' },
  { value: 'cc-by-nd', label: 'CC BY-ND (attribution, pas de modification)' },
  { value: 'cc-by-nc', label: 'CC BY-NC (attribution, pas d’usage commercial)' },
  { value: 'cc-by-nc-sa', label: 'CC BY-NC-SA (attribution, non commercial, partage identique)' },
  { value: 'cc-by-nc-nd', label: 'CC BY-NC-ND (attribution, non commercial, pas de modification)' },
  { value: 'gpl', label: 'GPL (logiciel libre)' },
  { value: 'reserved', label: 'Tous droits réservés' },
];

/** Les quatre rubriques de fichiers joints, dans l'ordre des onglets. */
export type ProjectFileKind = 'photos' | 'bom' | 'assembly' | 'other';

export interface ProjectFile {
  id: number;
  name: string;
  size: number;
  file: File;
}

export interface ProjectInfo {
  author: string;
  modelName: string;
  license: ProjectLicense;
  description: string;
  files: Readonly<Record<ProjectFileKind, readonly ProjectFile[]>>;
}

const EMPTY: ProjectInfo = {
  author: '',
  modelName: '',
  license: 'none',
  description: '',
  files: { photos: [], bom: [], assembly: [], other: [] },
};

let state: ProjectInfo = EMPTY;
let nextId = 1;
const listeners = new Set<() => void>();

function commit(next: ProjectInfo) {
  state = next;
  markProjectDirty();
  listeners.forEach((listener) => listener());
}

export const getProjectInfo = (): ProjectInfo => state;

export function subscribeProjectInfo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

type TextField = 'author' | 'modelName' | 'description';

export function setProjectText(field: TextField, value: string) {
  if (state[field] !== value) commit({ ...state, [field]: value });
}

export function setProjectLicense(license: ProjectLicense) {
  if (state.license !== license) commit({ ...state, license });
}

/** Ajoute des fichiers à une rubrique ; un fichier de même nom et de même taille déjà présent n'est pas ajouté deux fois. */
export function addProjectFiles(kind: ProjectFileKind, files: readonly File[]) {
  const known = state.files[kind];
  const added: ProjectFile[] = [];
  for (const file of files) {
    const present = [...known, ...added].some((k) => k.name === file.name && k.size === file.size);
    if (!present) added.push({ id: nextId++, name: file.name, size: file.size, file });
  }
  if (added.length > 0) commit({ ...state, files: { ...state.files, [kind]: [...known, ...added] } });
}

export function removeProjectFile(kind: ProjectFileKind, id: number) {
  const next = state.files[kind].filter((f) => f.id !== id);
  if (next.length !== state.files[kind].length) commit({ ...state, files: { ...state.files, [kind]: next } });
}

/** Nouveau projet : tout est remis à vide (ne marque pas le projet « modifié »). */
export function resetProjectInfo() {
  state = EMPTY;
  listeners.forEach((listener) => listener());
}

/** Taille lisible d'un fichier (« 1,2 Mo »). */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}
