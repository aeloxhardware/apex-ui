// Page du rideau à part : mêmes tuiles (veil/tiles.mjs) et même texte que le rideau de la page
// (SpaceTransitionOverlay). Piloté par curtain-process.cjs via `window.apexCurtain`.
import { drawVeilTiles, veilNow } from './veil/tiles.mjs';

/** Largeur visée par le nom de l'espace, et échelle à laquelle la page le mesure (début de son apparition). */
const NAME_WIDTH_PX = 260;
const MEASURE_SCALE = 0.85;

const byId = (id) => document.getElementById(id);
const canvas = byId('veil');
const ctx = canvas.getContext('2d');
let clock = null;
let extra = 0;
let scheduled = false;

/**
 * Même canevas que la page : la taille de sa fenêtre (`innerHeight + extra`), posé en haut de la zone (`--offset`). Le
 * tramage du dégradé tombe ainsi sur les mêmes pixels.
 */
function draw() {
  scheduled = false;
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight + extra;
  const width = Math.round(w * dpr);
  const height = Math.round(h * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    Object.assign(canvas, { width, height });
    Object.assign(canvas.style, { width: `${w}px`, height: `${h}px` });
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!clock) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const done = drawVeilTiles(ctx, w, h, dpr, clock, veilNow());
  if (!done) schedule();
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(draw);
}

/** Espacement des lettres qui fait remplir au nom la même largeur que dans la page. */
function spaceName(label) {
  const name = byId('label');
  name.textContent = label;
  name.style.letterSpacing = '0px';
  const natural = name.getBoundingClientRect().width * MEASURE_SCALE;
  name.style.letterSpacing = `${Math.max(NAME_WIDTH_PX - natural, 0) / Math.max(label.length - 1, 1)}px`;
}

window.apexCurtain = {
  play({ label, textDelay, offset = 0, extra: around = 0 }) {
    const { body } = document;
    body.className = '';
    spaceName(label);
    extra = around;
    body.style.setProperty('--offset', `${offset}px`);
    body.style.setProperty('--text-delay', `${Math.max(0, Number(textDelay) || 0)}ms`);
    void body.offsetWidth;
    body.className = 'in';
    clock = { dir: 'in', start: veilNow() };
    schedule();
  },
  out() {
    const shown = Number(getComputedStyle(byId('text')).opacity) > 0;
    document.body.className = shown ? 'out shown' : 'out';
    clock = { dir: 'out', start: veilNow() };
    schedule();
  },
  clear() {
    document.body.className = '';
    clock = null;
    schedule();
  },
};

window.addEventListener('resize', schedule);
