import type { RecentProject } from '@/components/useRecentProjects';
import { METRICS } from '../fidele/metrics';

/** Projet choisi dans la frise : son fichier, et sa place au cas où il disparaîtrait. */
export interface Choice {
  path: string;
  index: number;
}

/**
 * Projet montré au centre : celui qu'on a choisi ; s'il vient d'être supprimé, celui qui a pris sa place ; sans choix, le plus
 * récent.
 */
export function shownProject(projects: readonly RecentProject[], choice: Choice | null): RecentProject | null {
  const found = projects.find((p) => p.path === choice?.path);
  return found ?? projects[Math.min(choice?.index ?? 0, projects.length - 1)] ?? null;
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
export const projectDate = (modified: number) => dateFormat.format(new Date(modified));

/** En dessous de cette largeur, le projet n'a plus assez de place : « Merci à eux » se replie en premier. */
export const STAGE_MIN_WIDTH = 560;
const SHEET_SPACE = METRICS.sheetWidth + METRICS.sheetGap;

export interface CreditsLayout {
  open: boolean;
  /** Largeur que le panneau prend au projet affiché ; 0 quand il est replié, ou déplié par-dessus. */
  reserved: number;
}

/** Panneau de droite : ouvert tant que le projet garde sa place ; `wanted` est le dernier choix fait au bouton de repli. */
export function creditsLayout(viewWidth: number, dockWidth: number, wanted: boolean | null): CreditsLayout {
  const fits = viewWidth - dockWidth - SHEET_SPACE >= STAGE_MIN_WIDTH;
  const open = wanted ?? fits;
  return { open, reserved: open && fits ? SHEET_SPACE : 0 };
}

export type FriezeAction = { type: 'choose'; index: number } | { type: 'open' } | { type: 'toggle' };

/** Où se trouve le clavier : dans la frise ou nulle part, sur une case à cocher, ou sur un autre bouton. */
export type KeyPlace = 'frieze' | 'checkbox' | 'elsewhere';

const MOVES: Record<string, (index: number, last: number) => number> = {
  ArrowLeft: (index) => index - 1,
  ArrowRight: (index) => index + 1,
  Home: () => 0,
  End: (_index, last) => last,
};

/** Touche tapée sur l'Accueil → ce qu'elle fait dans la frise. Entrée et Espace gardent leur rôle sur les autres boutons. */
export function friezeKey(key: string, place: KeyPlace, index: number, count: number): FriezeAction | null {
  if (count === 0) return null;
  const move = MOVES[key];
  if (move) return { type: 'choose', index: Math.min(count - 1, Math.max(0, move(index, count - 1))) };
  if (key === 'Enter' && place !== 'elsewhere') return { type: 'open' };
  if (key === ' ' && place === 'frieze') return { type: 'toggle' };
  return null;
}

/** Coche ou décoche un projet, sans toucher à l'ensemble reçu. */
export function toggled(checked: ReadonlySet<string>, path: string): Set<string> {
  const next = new Set(checked);
  if (!next.delete(path)) next.add(path);
  return next;
}

/** Cases dont le projet est encore dans la liste, suivies à travers un renommage. */
export const renamedIn = (checked: ReadonlySet<string>, from: string, to: string): Set<string> =>
  new Set([...checked].map((path) => (path === from ? to : path)));

/**
 * Place du fond animé : gardé à la taille de la fenêtre (rien à recalculer quand un panneau change), il est décalé pour que son
 * centre tombe au milieu de la place du projet.
 */
export function backgroundShift(place: { top: number; bottom: number; left: number; right: number }): { x: number; y: number } {
  return { x: (place.left - place.right) / 2, y: (place.top - place.bottom) / 2 };
}
