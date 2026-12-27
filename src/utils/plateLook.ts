/**
 * Aspect du plateau dans la vue 3D, choisi par le thème (ADR 0009) : disque de verre (« Interface précédente ») ou plateau
 * à la forme du profil, avec ses touches autour (Fidèle). Le viewport le lit ici ; il ne connaît aucun thème.
 */
import { useSyncExternalStore } from 'react';
import type { ApexIconComponent } from '@/lib/icons';

/** Place réservée autour du plateau, en pixels de la vue 3D (barre d'outils, panneaux posés dessus). */
export interface FrameMargins {
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** Débord des touches à gauche et à droite du plateau (mm), s'il dépasse un rang à droite. */
  rim?: { left: number; right: number } | undefined;
}

/** Touche posée au bord du plateau. Sans `run`, elle n'est pas encore branchée. */
export interface PlateKey {
  id: string;
  label: string;
  /** Nom court, quand le plateau est petit à l'écran. */
  short?: string | undefined;
  help: string;
  icon: ApexIconComponent;
  run?: (() => void) | undefined;
  /** Dessin en couleur affiché à la place de `icon`. */
  art?: React.ReactNode;
  /** Outil en cours. */
  active?: boolean | undefined;
}

/** Rang de touches ajouté à gauche ou à droite du plateau. */
export interface PlateArc {
  side: 'left' | 'side';
  offset: number;
  depth: number;
  keys: PlateKey[];
}

export interface FlatPlateLook {
  kind: 'flat';
  margins: FrameMargins;
  /** Touches de l'avant : icône et texte. */
  front: PlateKey[];
  /** Touches de droite : icône seule. */
  side: PlateKey[];
  /** Autres rangs, icônes seules (thème « Apex Printbed »). */
  arcs?: PlateArc[] | undefined;
  /** Étiquettes au-dessus du coin arrière gauche. */
  tags: { id: string; label: string; help: string; run?: (() => void) | undefined }[];
}

type PlateLook = { kind: 'glass' } | FlatPlateLook;

const GLASS: PlateLook = { kind: 'glass' };
let current: PlateLook = GLASS;
const listeners = new Set<() => void>();

export const readPlateLook = (): PlateLook => current;

/** Sans argument : retour au disque de verre. */
export function setPlateLook(look: PlateLook = GLASS) {
  current = look;
  listeners.forEach((listener) => listener());
}

export function subscribePlateLook(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const usePlateLook = (): PlateLook => useSyncExternalStore(subscribePlateLook, readPlateLook);
