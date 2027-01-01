// Bobines sorties de l'AMS. Elles restent dans les données (`amsStore.ts`) : seul leur emplacement s'affiche vide, le temps
// qu'elles soient en main, en l'air ou sur le plateau. État partagé par l'AMS affiché et par le calque qui les dessine.
import { useSyncExternalStore } from 'react';
import type { ScreenBox } from '@/utils/spoolToss';
import { reorderByIds } from './amsSpoolsState';
import { updateAmsEntries } from './amsStore';

export interface SpoolTrip {
  id: string;
  /**
   * `held` en main ; `thrown` lâchée hors de l'AMS ; `carried` dans les mains de l'Assistant devenu humain (ADR 0022) ; `away` sur le plateau, ou le temps d'une explosion ; `docking` elle
   * rejoint son emplacement ; `returning` elle y regrandit.
   */
  phase: 'held' | 'thrown' | 'carried' | 'away' | 'docking' | 'returning';
  /** Où elle était à l'écran quand on l'a saisie. */
  box: ScreenBox;
  /** Sa taille en main, celle de l'AMS, et celle du matériau écrit dessus (px). */
  size: { width: number; height: number };
  labelPx: number;
  pointer: { id: number; x: number; y: number };
  /** Ordre de l'AMS avant la sortie, repris si elle n'y est pas reposée à la main. */
  home: readonly string[];
  /** Au-dessus de quoi elle est tenue. */
  over: 'out' | 'ams' | 'trash';
}

let trips: readonly SpoolTrip[] = [];
const listeners = new Set<() => void>();

function publish(next: readonly SpoolTrip[]) {
  if (next === trips) return;
  trips = next;
  listeners.forEach((l) => l());
}

export const getSpoolTrips = () => trips;

export function useSpoolTrips(): readonly SpoolTrip[] {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, getSpoolTrips);
}

const goHome = (trip: SpoolTrip) => updateAmsEntries((list) => reorderByIds(list, [...trip.home]));

/** Sort une bobine de l'AMS, tenue par le pointeur ; son emplacement reprend sa place d'origine, vide. */
export function takeSpoolOut(trip: Omit<SpoolTrip, 'phase' | 'over'>): void {
  const held: SpoolTrip = { ...trip, phase: 'held', over: 'out' };
  goHome(held);
  publish([...trips.filter((t) => t.id !== trip.id), held]);
}

export function updateSpoolTrip(id: string, change: Partial<Omit<SpoolTrip, 'id' | 'home'>>): void {
  const known = trips.find((t) => t.id === id);
  const keys = Object.keys(change) as (keyof typeof change)[];
  if (!known || keys.every((key) => known[key] === change[key])) return;
  const next = { ...known, ...change };
  // Sortie de nouveau du boîtier : l'emplacement qui suivait la souris retrouve sa place.
  if (known.over !== 'out' && next.over === 'out') goHome(known);
  publish(trips.map((t) => (t.id === id ? next : t)));
}

export function endSpoolTrip(id: string): void {
  if (trips.some((t) => t.id === id)) publish(trips.filter((t) => t.id !== id));
}

/** Durée de la réapparition dans l'AMS, celle de `spoolReturn` (AmsBox.module.scss). */
const RETURN_MS = 420;

/** La bobine partie reparaît dans son emplacement après `delayMs`. Sans effet si elle a été reprise ou rangée entre-temps. */
export function bringSpoolBack(id: string, delayMs: number): void {
  const is = (phase: SpoolTrip['phase']) => trips.some((t) => t.id === id && t.phase === phase);
  setTimeout(() => {
    if (!is('away')) return;
    updateSpoolTrip(id, { phase: 'returning' });
    setTimeout(() => is('returning') && endSpoolTrip(id), RETURN_MS);
  }, delayMs);
}

/** Toutes les bobines reprennent leur place d'un coup (changement d'espace, nouveau projet). */
export function clearSpoolTrips(): void {
  if (trips.length > 0) publish([]);
}
