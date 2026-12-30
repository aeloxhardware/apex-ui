// Surimpression de l'orbite : le point vert (centre) et le curseur d'orbite, posés sur la page au-dessus de la vue 3D.
import * as BABYLON from 'babylonjs';
import { drawOrbitCursor, ORBIT_CURSOR_HALF } from './orbitCursorArt';
import { readOrbitDials } from '@/utils/orbitDialPrefs';
import type { ViewportState } from './viewportState';

const DOT_PX = 10;
const CURSOR_PX = ORBIT_CURSOR_HALF * 2;

function createDot(): HTMLElement {
  const dot = document.createElement('div');
  dot.dataset.apexOrbitDot = '';
  dot.style.cssText = `position:fixed;width:${DOT_PX}px;height:${DOT_PX}px;margin:${-DOT_PX / 2}px 0 0 ${-DOT_PX / 2}px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 1px rgba(0,0,0,.6);pointer-events:none;z-index:2001;display:none`;
  return dot;
}

function createCursor(): HTMLCanvasElement {
  const cursor = document.createElement('canvas');
  cursor.dataset.apexOrbitCursor = '';
  cursor.style.cssText = `position:fixed;width:${CURSOR_PX}px;height:${CURSOR_PX}px;margin:${-ORBIT_CURSOR_HALF}px 0 0 ${-ORBIT_CURSOR_HALF}px;pointer-events:none;z-index:2000;display:none`;
  return cursor;
}

function moveTo(element: HTMLElement, x: number, y: number) {
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  element.style.display = 'block';
}

export function createOrbitOverlay(st: ViewportState) {
  const dot = createDot();
  const cursor = createCursor();
  document.body.append(cursor, dot);

  /** Le point vert, sur la place à l'écran du centre d'orbite. */
  const placeDot = (point: BABYLON.Vector3) => {
    const box = st.canvas.getBoundingClientRect();
    const view = new BABYLON.Viewport(0, 0, box.width, box.height);
    const at = BABYLON.Vector3.Project(point, BABYLON.Matrix.IdentityReadOnly, st.scene.getTransformMatrix(), view);
    moveTo(dot, box.left + at.x, box.top + at.y);
  };

  /** Le curseur d'orbite à la place de la flèche (masquée par `data-apex-orbiting`, voir globals.css). */
  const placeCursor = (x: number, y: number) => {
    const ctx = cursor.getContext('2d');
    if (!ctx) return;
    const ratio = window.devicePixelRatio || 1;
    cursor.width = Math.round(CURSOR_PX * ratio); // vide aussi le dessin précédent
    cursor.height = cursor.width;
    ctx.setTransform(ratio, 0, 0, ratio, ORBIT_CURSOR_HALF * ratio, ORBIT_CURSOR_HALF * ratio);
    drawOrbitCursor(ctx, st.camera, readOrbitDials());
    moveTo(cursor, x, y);
    st.canvas.dataset.apexOrbiting = '';
  };

  const hide = () => {
    dot.style.display = 'none';
    cursor.style.display = 'none';
    delete st.canvas.dataset.apexOrbiting;
  };
  const remove = () => {
    dot.remove();
    cursor.remove();
  };
  return { placeDot, placeCursor, hide, remove };
}
