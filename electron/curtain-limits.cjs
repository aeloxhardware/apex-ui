'use strict';
// Limites strictes du processus du rideau (ADR 0016). Elles sont ici, à un seul endroit, et vérifiées par test.
const LIMITS = Object.freeze({
  /** Tas JavaScript de la page du rideau (Mo). */
  jsHeapMb: 64,
  /** Mémoire de tous ses processus (Mo) : au-delà, il est tué et relancé. */
  memoryMb: 800,
  /** Battement de cœur (ms) et silence toléré avant de le déclarer mort. */
  pingMs: 500,
  silenceMs: 2000,
  /** Relances autorisées dans la fenêtre glissante ; ensuite, le rideau de la page prend le relais. */
  restarts: 3,
  restartWindowMs: 60000,
  /** Démarrage : au-delà sans « ready », il est déclaré mort. */
  startMs: 15000,
  /** Un rideau ne reste jamais à l'écran plus longtemps (un « out » perdu ne bloque pas l'application). */
  maxShownMs: 600000,
  labelChars: 80,
});

/** Raison de tuer le processus, sinon null. */
function deathReason({ now, ready, startedAt, pongAt, memoryMb }) {
  if (!ready) return now - startedAt > LIMITS.startMs ? 'démarrage trop long' : null;
  if (now - pongAt > LIMITS.silenceMs) return 'plus de réponse';
  return memoryMb > LIMITS.memoryMb ? 'mémoire dépassée' : null;
}

/** Relances récentes (dont celle-ci) et permission de relancer. */
function restartBudget(previous, now) {
  const recent = previous.filter((at) => now - at < LIMITS.restartWindowMs);
  if (recent.length >= LIMITS.restarts) return { allowed: false, restarts: recent };
  return { allowed: true, restarts: [...recent, now] };
}

/**
 * Rectangle couvert, en pixels de l'écran : la fenêtre d'Apex sans ce qui reste visible en haut (`top` : barre de titre
 * et barres d'Apex) ni en bas (`bottom` : bandeaux), en px CSS.
 */
function coverBounds(content, top, zoom, bottom = 0) {
  const scaled = (px) => Math.max(0, Math.round((Number(px) || 0) * zoom));
  const inset = Math.min(content.height, scaled(top));
  const height = Math.max(0, content.height - inset - scaled(bottom));
  return { x: content.x, y: content.y + inset, width: content.width, height };
}

const clipLabel = (label) => String(label ?? '').slice(0, LIMITS.labelChars);

module.exports = { LIMITS, deathReason, restartBudget, coverBounds, clipLabel };
