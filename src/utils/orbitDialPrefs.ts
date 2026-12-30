/**
 * Les deux cadrans du curseur d'orbite (Paramètres › Affichage) : le tour et l'inclinaison, chacun désactivé (par défaut)
 * ou affiché dans l'unité choisie.
 */
import { useSyncExternalStore } from 'react';

export const DIAL_UNITS = ['off', 'deg', 'rad', 'gon'] as const;
export type DialUnit = (typeof DIAL_UNITS)[number];
export type Dial = 'turn' | 'tilt';
export type Dials = Record<Dial, DialUnit>;

const KEYS: Record<Dial, string> = { turn: 'apex-orbit-dial-turn', tilt: 'apex-orbit-dial-tilt' };

function readStored(dial: Dial): DialUnit {
  try {
    const stored = localStorage.getItem(KEYS[dial]);
    return DIAL_UNITS.find((unit) => unit === stored) ?? 'off';
  } catch {
    return 'off'; // localStorage indisponible
  }
}

let dials: Dials = { turn: readStored('turn'), tilt: readStored('tilt') };
const listeners = new Set<() => void>();

export const readOrbitDials = (): Dials => dials;

export function setOrbitDial(dial: Dial, unit: DialUnit) {
  dials = { ...dials, [dial]: unit };
  try {
    localStorage.setItem(KEYS[dial], unit);
  } catch {
    // no-op : le choix vaut pour cette séance.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useOrbitDials = (): Dials => useSyncExternalStore(subscribe, readOrbitDials);

/** Un angle donné en degrés, écrit dans l'unité choisie. */
export function formatAngle(degrees: number, unit: Exclude<DialUnit, 'off'>): string {
  if (unit === 'deg') return `${degrees}°`;
  if (unit === 'gon') return `${Math.round(degrees / 0.9)} gr`;
  return `${((degrees * Math.PI) / 180).toFixed(2).replace('.', ',')} rad`;
}
