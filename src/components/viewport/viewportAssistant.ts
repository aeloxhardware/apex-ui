/**
 * Ordres de l'Assistant qui touchent au plateau. Chaque outil rend la phrase à dire : elle décrit ce qui a VRAIMENT été
 * fait. Les déplacements, rotations et tailles entrent dans l'historique (Ctrl+Z) comme un geste à la souris.
 */
import * as BABYLON from 'babylonjs';
import { emitApex, onApex } from '@/events/apexEvents';
import { rotationFor, towardVector, type ViewFrame } from '@/utils/assistantGeometry';
import { commitTransforms, stepHistory } from './viewportHistory';
import type { ViewportState } from './viewportState';

type Args = Record<string, unknown>;
type Tool = (st: ViewportState, args: Args) => string;

const text = (args: Args, key: string): string => (typeof args[key] === 'string' ? args[key] : '');
const num = (args: Args, key: string): number => (typeof args[key] === 'number' && Number.isFinite(args[key]) ? args[key] : 0);

const viewFrame = (camera: BABYLON.Camera): ViewFrame => ({
  forward: camera.getDirection(BABYLON.Axis.Z),
  right: camera.getDirection(BABYLON.Axis.X),
  up: camera.getDirection(BABYLON.Axis.Y),
});

/** Le modèle visé : la sélection, sinon le seul modèle du plateau. */
function targetModel(st: ViewportState): BABYLON.AbstractMesh | null {
  const selected = st.activeTransformMesh();
  if (selected) return selected;
  const models = Array.from(st.modelsRef.current ?? []).filter((m) => !m.isDisposed());
  return models.length === 1 ? (models[0] ?? null) : null;
}

function bounds(mesh: BABYLON.AbstractMesh) {
  mesh.computeWorldMatrix(true);
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  return { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2, base: min.y };
}

const hasModels = (st: ViewportState): boolean => (st.modelsRef.current?.size ?? 0) > 0;

/** Applique `change` au modèle visé, le repose à sa place sur le plateau (`keep`) et l'inscrit dans l'historique. */
function transform(st: ViewportState, keep: boolean, change: (mesh: BABYLON.AbstractMesh) => string): string {
  const mesh = targetModel(st);
  if (!mesh) return hasModels(st) ? 'Sélectionnez d’abord un modèle.' : 'Il n’y a aucun modèle sur le plateau.';
  commitTransforms(st);
  const before = bounds(mesh);
  const said = change(mesh);
  if (keep) {
    const after = bounds(mesh);
    mesh.position.x += before.x - after.x;
    mesh.position.z += before.z - after.z;
    mesh.position.y += st.PLATE_SURFACE_Y - after.base;
    mesh.computeWorldMatrix(true);
  }
  commitTransforms(st);
  st.emitTransformState();
  return said;
}

const rotate: Tool = (st, args) => {
  const turn = rotationFor(text(args, 'axis'), num(args, 'degrees'), text(args, 'toward'), viewFrame(st.camera));
  if (!turn) return 'De ce point de vue, ce sens n’existe pas pour cet axe. Dites plutôt à gauche, à droite, vers moi ou vers le fond.';
  return transform(st, true, (mesh) => {
    const current = mesh.rotationQuaternion ?? BABYLON.Quaternion.FromEulerVector(mesh.rotation);
    mesh.rotationQuaternion = BABYLON.Quaternion.RotationAxis(turn.axis, turn.angle).multiply(current);
    mesh.rotation.set(0, 0, 0);
    return `J’ai tourné le modèle de ${Math.abs(num(args, 'degrees'))} degrés.`;
  });
};

const move: Tool = (st, args) => {
  const toward = text(args, 'toward');
  const direction = towardVector(toward, viewFrame(st.camera));
  if (toward !== 'center' && !direction) return 'Je n’ai pas compris la direction.';
  return transform(st, false, (mesh) => {
    const at = bounds(mesh);
    const step = direction ? direction.scale(num(args, 'mm')) : new BABYLON.Vector3(-at.x, 0, -at.z);
    mesh.position.addInPlace(step);
    // Jamais sous le plateau.
    mesh.position.y += Math.max(0, st.PLATE_SURFACE_Y - bounds(mesh).base);
    return direction ? `J’ai déplacé le modèle de ${num(args, 'mm')} millimètres.` : 'J’ai remis le modèle au milieu du plateau.';
  });
};

const scale: Tool = (st, args) => {
  const percent = num(args, 'percent');
  if (percent <= 0) return 'Cette taille n’est pas possible.';
  return transform(st, true, (mesh) => {
    mesh.scaling.scaleInPlace(percent / 100);
    return `Le modèle fait maintenant ${Math.round(percent)} % de sa taille d’avant.`;
  });
};

const arrange: Tool = (st) => {
  if (!hasModels(st)) return 'Il n’y a aucun modèle sur le plateau.';
  emitApex('apex-arrange-models');
  return 'Je dispose les modèles sur le plateau.';
};

const selectAll: Tool = (st, args) => {
  if (!hasModels(st)) return 'Il n’y a aucun modèle sur le plateau.';
  const one = args.one === true;
  if (one && (st.modelsRef.current?.size ?? 0) > 1) return 'Il y a plusieurs modèles : cliquez sur celui à sélectionner.';
  emitApex('apex-select-all-models');
  return one ? 'Le modèle est sélectionné.' : 'Tous les modèles sont sélectionnés.';
};

const view: Tool = (_st, args) => {
  emitApex('apex-set-camera-view', { view: text(args, 'view') });
  return 'Voici la vue demandée.';
};

const TOOLS: Record<string, Tool> = {
  rotate,
  move,
  scale,
  arrange,
  select_all: selectAll,
  view,
  undo: (st) => (stepHistory(st, 'undo') ? 'J’ai annulé la dernière action.' : 'Il n’y a rien à annuler.'),
  redo: (st) => (stepHistory(st, 'redo') ? 'J’ai rétabli l’action.' : 'Il n’y a rien à rétablir.'),
};

export function setupViewportAssistant(st: ViewportState) {
  const off = onApex('apex-assistant-viewport', ({ tool, args, reply }) => {
    const root = document.documentElement.dataset;
    if (root.apexSceneHidden === '1' || root.apexSpace !== 'preparation') return reply('Ouvrez d’abord la Préparation.');
    reply(TOOLS[tool]?.(st, args) ?? 'Je ne sais pas encore faire cela.');
  });
  st.offAssistant = off;
}
