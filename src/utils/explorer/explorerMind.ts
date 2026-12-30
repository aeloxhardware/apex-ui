/** Ce que l'Assistant décide pendant sa promenade : combien de temps elle dure, où aller ensuite, quoi dire. Logique pure. */
import { createMessageDeck } from '../messageDeck';
import type { PlaceKind } from './explorerPhrases';

const SHORTEST_S = 20;
const LONGEST_S = 80;

/** Durée d'une promenade : de 20 s à 1 min 20. */
export const outingSeconds = (random: () => number = Math.random): number => SHORTEST_S + random() * (LONGEST_S - SHORTEST_S);

/** Temps de lecture d'un message (s). */
export const readingSeconds = (text: string): number => Math.min(7, Math.max(3.2, 1.6 + text.length * 0.045));

export interface Sight<T> {
  kind: PlaceKind | 'model';
  /** Ce qui distingue deux endroits de même nature. */
  key: string;
  spot: T;
}

/**
 * Choisit la prochaine étape : d'abord les modèles pas encore examinés, puis un endroit d'une autre nature que le précédent, en
 * évitant ceux déjà vus tant qu'il en reste.
 */
export function createItinerary(random: () => number = Math.random) {
  const seen = new Set<string>();
  let last: string | null = null;
  const pick = <T>(list: readonly T[]): T | null => list[Math.floor(random() * list.length)] ?? null;
  return <T>(sights: readonly Sight<T>[]): Sight<T> | null => {
    const fresh = sights.filter((s) => !seen.has(s.key));
    const models = fresh.filter((s) => s.kind === 'model');
    const places = sights.filter((s) => s.kind !== 'model');
    const freshPlaces = places.filter((s) => !seen.has(s.key));
    // Un modèle sur deux étapes au plus : il se promène aussi.
    const next = last !== 'model' && models.length > 0 ? models : freshPlaces.length > 0 ? freshPlaces : places;
    const other = next.filter((s) => s.kind !== last);
    const kinds = [...new Set((other.length > 0 ? other : next).map((s) => s.kind))];
    const kind = pick(kinds);
    const choice = pick(next.filter((s) => s.kind === kind));
    if (!choice) return null;
    seen.add(choice.key);
    last = choice.kind;
    return choice;
  };
}

/** Un message par sujet, sans répétition avant d'avoir épuisé le sujet. */
export function createTalk(random: () => number = Math.random) {
  const decks = new Map<readonly string[], () => string>();
  return (lines: readonly string[]): string => {
    const deck = decks.get(lines) ?? createMessageDeck(lines, random);
    decks.set(lines, deck);
    return deck();
  };
}
