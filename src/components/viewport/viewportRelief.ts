// Texte, dessin SVG et image en relief ou en creux : l'aperçu suit la face visée, un clic fond le dessin dans le modèle.
import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import { isReliefTool, type ReliefSettings } from '@/utils/objectTools';
import { heightBlock, type ReliefShape } from '@/utils/reliefShape';
import { combineSolids, extrudeContours } from '@/utils/solids';
import { setupFacePicker, type FaceHit } from './viewportFacePick';
import { rebuildModels } from './viewportSolidTools';
import type { ViewportState } from './viewportState';

const COLOR = new BABYLON.Color3(0.96, 0.62, 0.04);
/** Un creux commence au-dessus de la face (mm), pour ne laisser aucune peau. */
const OVERSHOOT = 1;
/** Écart (mm) de l'aperçu à la face. */
const PREVIEW_GAP = 0.05;

interface Basis {
  right: BABYLON.Vector3;
  up: BABYLON.Vector3;
  normal: BABYLON.Vector3;
}

/** Repère de la face vu de l'extérieur : le haut du dessin vers le haut de la machine, ou vers l'arrière du plateau sur une face couchée. */
function basisOf(normal: BABYLON.Vector3, turn: number): Basis {
  const axis = Math.abs(normal.y) > 0.99 ? BABYLON.Axis.Z : BABYLON.Axis.Y;
  const up0 = axis.subtract(normal.scale(BABYLON.Vector3.Dot(axis, normal))).normalize();
  const right0 = BABYLON.Vector3.Cross(up0, normal.scale(-1));
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  return { normal, right: right0.scale(c).add(up0.scale(s)), up: up0.scale(c).subtract(right0.scale(s)) };
}

/** Volume du dessin, debout sur z = 0 (la face) ; en creux, sous elle. */
async function reliefSolid(shape: ReliefShape, { depth, sink, engrave }: ReliefSettings): Promise<number[]> {
  const under = engrave ? OVERSHOOT : sink;
  if (shape.kind === 'heights') {
    const block = heightBlock(shape, depth, under);
    return engrave ? block.map((v, i) => (i % 3 === 2 ? -v : v)) : block;
  }
  const solid = await extrudeContours(shape.contours, depth + under);
  const shift = engrave ? -depth : -under;
  return solid.map((v, i) => (i % 3 === 2 ? v + shift : v));
}

/** Du repère de la face à celui de la scène. */
function placeOn(tris: number[], origin: BABYLON.Vector3, { right, up, normal }: Basis): number[] {
  const out: number[] = [];
  for (let i = 0; i + 2 < tris.length; i += 3) {
    const [u, v, w] = [tris[i] as number, tris[i + 1] as number, tris[i + 2] as number];
    const p = origin.add(right.scale(u)).addInPlace(up.scale(v)).addInPlace(normal.scale(w));
    out.push(p.x, p.y, p.z);
  }
  return out;
}

function stamp(st: ViewportState, settings: ReliefSettings, { model, point, normal }: FaceHit) {
  const { shape, engrave, turn } = settings;
  if (!shape) return;
  void rebuildModels(st, [model], async ([tris = []]) => {
    const relief = placeOn(await reliefSolid(shape, settings), point, basisOf(normal, turn));
    return [await combineSolids(engrave ? 'subtract' : 'union', [tris, relief])];
  });
}

/** Cadre du dessin sous le pointeur, et ses contours. */
function createPreview(scene: BABYLON.Scene) {
  let lines: BABYLON.LinesMesh | null = null;
  const rectangle = ({ width, height }: ReliefShape): [number, number][] => {
    const [x, y] = [width / 2, height / 2];
    return [
      [-x, -y],
      [x, -y],
      [x, y],
      [-x, y],
    ];
  };
  const clear = () => {
    lines?.dispose();
    lines = null;
  };
  return {
    clear,
    show(shape: ReliefShape, origin: BABYLON.Vector3, basis: Basis) {
      clear();
      const loops = shape.kind === 'contours' ? shape.contours : [rectangle(shape)];
      const toScene = ([u, v]: [number, number]) =>
        origin.add(basis.right.scale(u)).addInPlace(basis.up.scale(v)).addInPlace(basis.normal.scale(PREVIEW_GAP));
      const drawn = loops.map((loop) => [...loop, ...loop.slice(0, 1)].map(toScene));
      lines = BABYLON.MeshBuilder.CreateLineSystem('apexReliefPreview', { lines: drawn }, scene);
      lines.color = COLOR;
      lines.isPickable = false;
    },
    dispose() {
      clear();
    },
  };
}

export function setupViewportRelief(st: ViewportState) {
  let active = false;
  let busy = false;
  let settings: ReliefSettings | null = null;
  const preview = createPreview(st.scene);
  const hover = (hit: FaceHit | null) => {
    if (!hit || !settings?.shape || busy) return preview.clear();
    preview.show(settings.shape, hit.point, basisOf(hit.normal, settings.turn));
  };
  const stop = () => {
    active = false;
    preview.clear();
  };
  const offs = [
    setupFacePicker(st, { isActive: () => active, onPick: (hit) => settings && !busy && stamp(st, settings, hit), onHover: hover }),
    onApex('apex-tool-changed', ({ tool }) => {
      if (isReliefTool(tool)) active = true;
      else stop();
    }),
    onApex('apex-space-changed', stop),
    onApex('apex-tool-status', (status) => {
      busy = status.busy;
      preview.clear();
    }),
    onApex('apex-relief-settings', (next) => {
      settings = next;
      preview.clear();
    }),
    preview.dispose,
  ];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
