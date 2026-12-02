/**
 * Niveaux de la voix de l'Assistant pour la sphère audio. Le service analyse la phrase avant de la jouer et envoie, au rythme de
 * la lecture, un spectre de 32 bandes logarithmiques (grave → aigu, 0 à 1, message `speech_levels`). Ici on le lisse (montée
 * rapide, retombée plus lente) et on en tire ce que la sphère attend : 8 bandes nommées, le spectre en 0..255 et une énergie
 * globale. Même découpage que le visualiseur audio de l'utilisateur (`music-visualizer`, `AudioEngine.ts`).
 */

export const SPECTRUM_SIZE = 32;
export const BAND_COUNT = 8;
const GROUP = SPECTRUM_SIZE / BAND_COUNT;

/** Au-delà de ce délai sans nouveau niveau (voix coupée, service lent), le spectre retombe au repos. */
export const LEVELS_STALE_MS = 200;

const FRAME_MS = 1000 / 60;
const ATTACK = 0.3;
const RELEASE = 0.06;
const SETTLED = 0.004;
const ENERGY_RATE = 0.15;

export interface Levels {
  /** 8 bandes (0..1) : grave (0) → aigu (7). */
  bands: Float32Array;
  /** 32 bandes (0..255), du grave (index 0) à l'aigu, estompées entre voisines. */
  spectrum: Uint8Array;
  /** 0 = silence, 1 = intense. */
  energy: number;
}

export const createLevels = (): Levels => ({
  bands: new Float32Array(BAND_COUNT),
  spectrum: new Uint8Array(SPECTRUM_SIZE),
  energy: 0,
});

const at = (values: ArrayLike<number>, index: number): number => values[index] ?? 0;

/** Niveaux frais : les derniers reçus, ou des zéros s'ils datent de plus de `LEVELS_STALE_MS`. */
export function freshBands(bands: readonly number[], receivedAt: number, now: number): readonly number[] {
  return now - receivedAt > LEVELS_STALE_MS ? new Array<number>(SPECTRUM_SIZE).fill(0) : bands;
}

/** Un pas de lissage de `dtMs` millisecondes (indépendant de la cadence d'affichage), en place. */
export function smoothToward(smooth: Float32Array, target: readonly number[], dtMs: number): void {
  const frames = Math.max(0, dtMs) / FRAME_MS;
  for (let i = 0; i < SPECTRUM_SIZE; i++) {
    const goal = Math.min(1, Math.max(0, at(target, i)));
    const now = at(smooth, i);
    const rate = 1 - Math.pow(1 - (goal > now ? ATTACK : RELEASE), frames);
    const next = now + (goal - now) * rate;
    smooth[i] = next < SETTLED && goal === 0 ? 0 : next;
  }
}

/** Spectre lissé -> 8 bandes (le pic de chaque groupe de 4) + spectre estompé entre bandes voisines. */
export function buildLevels(smooth: Float32Array, energy: number, out: Levels): Levels {
  for (let band = 0; band < BAND_COUNT; band++) {
    let peak = 0;
    for (let k = 0; k < GROUP; k++) peak = Math.max(peak, at(smooth, band * GROUP + k));
    out.bands[band] = peak;
  }
  for (let i = 0; i < SPECTRUM_SIZE; i++) {
    let sum = 0;
    let weights = 0;
    for (let k = -2; k <= 2; k++) {
      const weight = 3 - Math.abs(k);
      sum += at(smooth, Math.min(SPECTRUM_SIZE - 1, Math.max(0, i + k))) * weight;
      weights += weight;
    }
    out.spectrum[i] = Math.round((sum / weights) * 255);
  }
  out.energy = energy;
  return out;
}

/**
 * Lecteur de niveaux pour la sphère : à chaque appel (une fois par image), lit les derniers niveaux reçus du service,
 * avance le lissage du temps écoulé et renvoie les `Levels` (le même objet, réécrit).
 */
export function createSpeechLevels(read: () => readonly number[], clock: () => number = () => performance.now()): () => Levels {
  const smooth = new Float32Array(SPECTRUM_SIZE);
  const levels = createLevels();
  let energy = 0;
  let last = 0;
  return () => {
    const now = clock();
    const dt = last === 0 ? FRAME_MS : Math.min(100, now - last);
    last = now;
    const target = read();
    smoothToward(smooth, target, dt);
    const loudest = target.reduce((m, v) => Math.max(m, v), 0);
    energy += (Math.min(1, loudest * 1.4) - energy) * (1 - Math.pow(1 - ENERGY_RATE, dt / FRAME_MS));
    return buildLevels(smooth, energy < SETTLED ? 0 : energy, levels);
  };
}
