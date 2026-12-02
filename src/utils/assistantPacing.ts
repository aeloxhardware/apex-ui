/**
 * Cadence de l'apparition du texte de l'Assistant (caractère par caractère, avec un petit fondu côté CSS).
 *
 * Le modèle écrit par à-coups (un jeton à la fois, à un débit variable) : afficher les caractères à
 * leur arrivée ferait saccader le texte. On les dévoile donc à un rythme lissé qui suit le débit
 * d'écriture mesuré par le service (`reply_rate`), borné pour rester lisible :
 *  - jamais plus lent que MIN_CPS (un modèle très lent ne doit pas paraître figé) ni plus rapide que MAX_CPS ;
 *  - un petit tampon au départ évite de bégayer sur les premiers caractères ;
 *  - si le retard s'accumule, on accélère pour le rattraper en CATCH_UP_S secondes ;
 *  - quand la réponse est terminée, le reste est dévoilé en FINISH_S secondes au plus.
 * C'est un cache-misère assumé : il rend l'écriture fluide pour l'humain, sans cacher le temps réel de génération.
 */

export const PACING = {
  /** Débit si le service n'en a pas encore mesuré (caractères par seconde). */
  defaultCps: 40,
  minCps: 14,
  maxCps: 90,
  /** Au-delà de ce retard (en secondes de lecture au rythme courant), on accélère. */
  catchUpSeconds: 1.2,
  /** Plafond de l'accélération de rattrapage. */
  catchUpMaxCps: 180,
  /** Caractères disponibles avant de commencer, ou délai maximal d'attente (secondes). */
  startBufferChars: 6,
  startDelaySeconds: 0.25,
  /** Durée maximale pour dévoiler le reste une fois la réponse terminée. */
  finishSeconds: 1,
} as const;

export interface PacerState {
  /** Nombre de caractères dévoilés (fractionnaire : l'avance se cumule entre deux images). */
  revealed: number;
  /** Temps écoulé sans rien dévoiler au départ, en secondes. */
  waited: number;
  /** Temps écoulé depuis la fin de la réponse, en secondes (0 tant qu'elle n'est pas terminée). */
  doneFor: number;
}

export interface PacerInput {
  /** Nombre de caractères reçus du service, dévoilés ou non. */
  available: number;
  /** Débit d'écriture mesuré par le service (0 : inconnu). */
  charsPerS: number;
  /** La réponse est terminée : plus rien n'arrivera. */
  done: boolean;
  /** Durée depuis la dernière image, en secondes. */
  dt: number;
}

export const initialPacer: PacerState = { revealed: 0, waited: 0, doneFor: 0 };

/**
 * Rythme de dévoilement (caractères par seconde) pour un retard donné. `doneFor` : secondes écoulées depuis
 * la fin de la réponse ; le reste est alors dévoilé de façon à tout afficher au bout de FINISH_S, pas plus tard.
 */
export function revealSpeed(backlog: number, charsPerS: number, done: boolean, doneFor = 0, dt = 1 / 60): number {
  const measured = charsPerS > 0 ? charsPerS : PACING.defaultCps;
  let speed = Math.min(PACING.maxCps, Math.max(PACING.minCps, measured));
  if (backlog / speed > PACING.catchUpSeconds) speed = Math.min(PACING.catchUpMaxCps, backlog / PACING.catchUpSeconds);
  if (done) speed = Math.max(speed, backlog / Math.max(PACING.finishSeconds - doneFor, dt));
  return speed;
}

export function advancePacer(state: PacerState, input: PacerInput): PacerState {
  const doneFor = input.done ? state.doneFor + input.dt : 0;
  const backlog = input.available - state.revealed;
  if (backlog <= 0) return { ...state, doneFor, revealed: Math.min(state.revealed, input.available) };
  const starting = state.revealed === 0 && !input.done;
  if (starting && backlog < PACING.startBufferChars && state.waited < PACING.startDelaySeconds) {
    return { ...state, doneFor, waited: state.waited + input.dt };
  }
  const speed = revealSpeed(backlog, input.charsPerS, input.done, doneFor, input.dt);
  return { ...state, doneFor, revealed: Math.min(input.available, state.revealed + speed * input.dt) };
}

/** Le texte est entièrement affiché et rien n'est attendu : le curseur « _ » peut disparaître. */
export function pacerFinished(state: PacerState, available: number, done: boolean): boolean {
  return done && state.revealed >= available;
}
