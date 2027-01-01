/**
 * Plateaux du projet. Chaque plateau occupe un emplacement fixe d'une grille (le n° 0 au centre de la scène, les autres à
 * droite et devant) : en ajouter ou en retirer ne déplace aucun modèle, et l'annulation reste juste. Un modèle appartient au
 * plateau sur lequel il est posé. Découpe, import et disposition portent sur le plateau actif.
 */
import { useSyncExternalStore } from 'react';

export const MAX_PLATES = 36;
/** Espace entre deux plateaux (mm) : la place des touches posées autour du plateau actif. */
const GAP_MM = 70;

export interface PlateDims {
  width: number;
  depth: number;
}

export interface PlatesState {
  /** Emplacements occupés, dans l'ordre : le plateau n° i + 1 est à `slots[i]`. */
  slots: number[];
  active: number;
  /** Plateaux verrouillés : la disposition automatique n'y touche pas. */
  locked?: readonly number[];
}

/** Emplacements par carrés croissants : 0 au coin arrière gauche, puis 1 à droite, 2 et 3 devant, 4 à droite, etc. */
export function slotCell(slot: number): { col: number; row: number } {
  const k = Math.floor(Math.sqrt(slot));
  const i = slot - k * k;
  return i < k ? { col: k, row: i } : { col: i - k, row: k };
}

const slotOfCell = (col: number, row: number) => {
  const k = Math.max(col, row);
  return col === k && row < k ? k * k + row : k * k + k + col;
};

/** Centre de l'emplacement dans la scène (mm) : les rangées avancent vers l'avant, soit les Z négatifs. */
export function slotOrigin(slot: number, plate: PlateDims): { x: number; z: number } {
  const { col, row } = slotCell(slot);
  return { x: col * (plate.width + GAP_MM), z: row === 0 ? 0 : -row * (plate.depth + GAP_MM) };
}

/** Emplacement dont le contour contient le point ; `null` entre deux plateaux ou hors de la grille. */
export function slotAt(x: number, z: number, plate: PlateDims): number | null {
  const col = Math.round(x / (plate.width + GAP_MM));
  const row = Math.round(-z / (plate.depth + GAP_MM));
  if (col < 0 || row < 0) return null;
  const slot = slotOfCell(col, row);
  const origin = slotOrigin(slot, plate);
  return Math.abs(x - origin.x) <= plate.width / 2 && Math.abs(z - origin.z) <= plate.depth / 2 ? slot : null;
}

/** Vrai si un modèle centré en (x, z) est du plateau actif. Avec un seul plateau, tout modèle en est. */
export function onActivePlate(state: PlatesState, x: number, z: number, plate: PlateDims): boolean {
  return state.slots.length === 1 || slotAt(x, z, plate) === state.active;
}

const FIRST: PlatesState = { slots: [0], active: 0 };

function withPlate(state: PlatesState, slot: number): PlatesState {
  if (state.slots.includes(slot) || state.slots.length >= MAX_PLATES) return state;
  return { ...state, slots: [...state.slots, slot].sort((a, b) => a - b) };
}

/** Nouveau plateau au premier emplacement libre ; il devient actif. */
export function withNewPlate(state: PlatesState): PlatesState {
  if (state.slots.length >= MAX_PLATES) return state;
  let slot = 0;
  while (state.slots.includes(slot)) slot += 1;
  return { ...withPlate(state, slot), active: slot };
}

/** Retire un plateau, sauf le dernier ; le plateau voisin devient actif. */
export function withoutPlate(state: PlatesState, slot: number): PlatesState {
  const index = state.slots.indexOf(slot);
  if (index < 0 || state.slots.length === 1) return state;
  const slots = state.slots.filter((s) => s !== slot);
  const active = state.active === slot ? (slots[Math.max(0, index - 1)] ?? 0) : state.active;
  const next = { ...state, slots, active };
  return state.locked ? { ...next, locked: state.locked.filter((s) => s !== slot) } : next;
}

/** Verrouille un plateau, ou le déverrouille. */
export function withLockToggled(state: PlatesState, slot: number): PlatesState {
  const locked = state.locked ?? [];
  return { ...state, locked: locked.includes(slot) ? locked.filter((s) => s !== slot) : [...locked, slot] };
}

let current = FIRST;
const listeners = new Set<() => void>();

export const getPlates = (): PlatesState => current;

function subscribePlates(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function set(next: PlatesState) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

export const addPlate = () => set(withNewPlate(current));
export const removePlate = (slot: number) => set(withoutPlate(current, slot));
export const ensurePlate = (slot: number) => set(withPlate(current, slot));
export const togglePlateLock = () => set(withLockToggled(current, current.active));
/** Le plateau actif est-il verrouillé ? */
export const isPlateLocked = () => current.locked?.includes(current.active) ?? false;
export const resetPlates = () => set(FIRST);
export function selectPlate(slot: number) {
  if (slot !== current.active && current.slots.includes(slot)) set({ ...current, active: slot });
}

export const usePlates = () => useSyncExternalStore(subscribePlates, getPlates);
