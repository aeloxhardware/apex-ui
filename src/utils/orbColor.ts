/**
 * Éclat des couleurs de la sphère de l'Assistant : très vives et fluo quand il est actif, ternes quand il ne l'est pas, vibrantes au
 * rythme de sa voix quand il parle. Les couleurs elles-mêmes et leur mouvement sont dans `orbFluid.ts` ; ici, seules la teinte
 * secouée, la saturation et la luminosité appliquées à chaque image. Fonctions pures, testées.
 */

export type OrbMood = 'inactive' | 'active' | 'speaking';

export interface OrbTone {
  saturate: number;
  brightness: number;
  /** Force de la voix lissée, 0 à 1. */
  voice: number;
}

const TARGETS: Record<OrbMood, { saturate: number; brightness: number }> = {
  inactive: { saturate: 0.35, brightness: 0.7 },
  active: { saturate: 1.25, brightness: 1.12 },
  speaking: { saturate: 1.35, brightness: 1.18 },
};

/** Constante de temps du retour vers la cible, ms (changement d'état en douceur, et pas de clignotement avec la voix). */
const TONE_TAU_MS = 260;
/** Secousse de teinte à pleine voix, degrés. Sa période reste au-dessus de 333 ms : moins de 3 battements par seconde (WCAG 2.3.1). */
export const SHAKE_DEGREES = 18;
export const SHAKE_PERIOD_MS = 380;
/** Éclat et saturation que la voix ajoute à pleine puissance. */
const VOICE_SATURATE = 0.4;
const VOICE_BRIGHTNESS = 0.3;

/** Identifiant du filtre SVG qui peint la sphère (components/assistant/OrbGradient.tsx). */
export const ORB_FILTER_ID = 'apex-assistant-orb-gradient';

export const orbMood = (listening: boolean, speaking: boolean): OrbMood => {
  if (speaking) return 'speaking';
  return listening ? 'active' : 'inactive';
};

export const initialTone = (mood: OrbMood): OrbTone => ({ ...TARGETS[mood], voice: 0 });

const approach = (current: number, target: number, dtMs: number): number =>
  target + (current - target) * Math.exp(-Math.max(0, dtMs) / TONE_TAU_MS);

/** Image suivante : le ton se rapproche de celui de l'état ; la voix (`energy`, 0 à 1) l'avive. */
export function stepTone(tone: OrbTone, mood: OrbMood, dtMs: number, energy: number): OrbTone {
  const goal = TARGETS[mood];
  const loud = mood === 'speaking' ? Math.min(1, Math.max(0, energy)) : 0;
  return {
    saturate: approach(tone.saturate, goal.saturate + loud * VOICE_SATURATE, dtMs),
    brightness: approach(tone.brightness, goal.brightness + loud * VOICE_BRIGHTNESS, dtMs),
    voice: approach(tone.voice, loud, dtMs),
  };
}

/** Secousse de teinte à l'instant `timeMs`, degrés : elle suit la voix et ne bouge pas sans elle. */
export const hueShake = (tone: OrbTone, timeMs: number): number =>
  Math.sin((timeMs / SHAKE_PERIOD_MS) * 2 * Math.PI) * tone.voice * SHAKE_DEGREES;

/** Refus signalé : le rose-rouge monte, domine jusqu'à la fin de la réponse, puis rend la sphère à ses couleurs (ms). Pas d'éclair. */
const REFUSAL_RISE_MS = 220;
const REFUSAL_FALL_MS = 900;
export const REFUSAL_PEAK = 0.88;

/** Avancée du rose-rouge (0 à 1) à l'image suivante : elle monte tant que le refus est à l'écran (`alarmed`), puis redescend. */
export const stepBlush = (level: number, alarmed: boolean, dtMs: number): number =>
  Math.min(1, Math.max(0, level + (alarmed ? dtMs / REFUSAL_RISE_MS : -dtMs / REFUSAL_FALL_MS)));

/** Part de rose-rouge (0 à `REFUSAL_PEAK`) pour cette avancée, en douceur aux deux bouts. */
export const blushOpacity = (level: number): number => REFUSAL_PEAK * level * level * (3 - 2 * level);

/** Valeur CSS `filter` : les couleurs fluides (filtre SVG), puis teinte, saturation et luminosité. */
export const filterCss = (tone: OrbTone, hue: number): string =>
  `url(#${ORB_FILTER_ID}) hue-rotate(${hue.toFixed(1)}deg) saturate(${tone.saturate.toFixed(2)}) brightness(${tone.brightness.toFixed(2)})`;
