/**
 * Pannes de l'Assistant (décision de l'utilisateur, 2026-12-28) : la sphère devient rouge, un message demande de patienter et
 * l'Assistant est rechargé tout seul. Après `MAX_RELOADS` essais ratés, on cesse d'insister et la main revient à l'utilisateur.
 */

export const ASSISTANT_FAULT_TEXT = 'L’Assistant a rencontré une erreur. Veuillez patienter pendant la résolution du problème.';
/** Après abandon : la même phrase, sans la promesse d'une résolution. */
export const ASSISTANT_FAULT_FINAL_TEXT = 'L’Assistant a rencontré une erreur.';

export const MAX_RELOADS = 3;
/** Attente avant de recharger, ms : le temps de lire le message. */
export const RELOAD_DELAY_MS = 4000;
