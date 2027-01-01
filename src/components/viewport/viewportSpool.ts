// Bobine lancée depuis l'AMS et tombée sur le plateau (ADR 0011). C'est un décor : elle n'entre pas dans `modelsRef`, donc
// ni découpée, ni enregistrée, ni listée. L'AMS et la vue 3D se parlent par `apex-spool-launch`, `-grab` et `-gone`.
import * as BABYLON from 'babylonjs';
import { emitApex, onApex } from '@/events/apexEvents';
import { SPOOL_ON_PLATE_TIP } from '@/utils/amsTooltips';
import { landingTime, leaveTime, takeOverTime, tossAt, TOSS_GRAVITY, type FlyingSpool } from '@/utils/spoolToss';
import { hideBottomTip, showBottomTip } from '../edit-node/bottomTooltip';
import { planApproach, plateUnder, spoolLens } from './spoolApproach';
import { buildSpoolMesh, SPOOL_MESH_PREFIX } from './spoolMesh';
import { startRun, type RunInput, type SpoolRun } from './spoolRun';
import { createObstacles, plateTops } from './spoolWorld';
import { uiPickPredicate } from './viewportPointer';
import type { ViewportState } from './viewportState';

/** Plus long pas de temps rattrapé en une image : au-delà (fenêtre en arrière-plan), la chute reprend où elle en était. */
const MAX_STEP_S = 0.1;
const STOW_S = 0.12;
/** Une bobine que l'Assistant vient chercher l'attend ce temps après son dernier signe (ms). */
const CLAIM_MS = 1500;

/** Vue de la caméra à cet instant. */
function lensOf(st: ViewportState) {
  const { left, top, width, height } = st.canvas.getBoundingClientRect();
  return spoolLens(st.camera.getViewMatrix(), st.camera.getProjectionMatrix(), { left, top, width, height });
}

/** Vrai si la vue 3D est à nu en ce point de la fenêtre (la copie de la bobine, au-dessus de tout, ne compte pas). */
function isBare(canvas: HTMLCanvasElement, x: number, y: number): boolean {
  return document.elementsFromPoint(x, y).find((el) => !el.closest('[data-apex-spool-out]')) === canvas;
}

const isShown = (st: ViewportState) =>
  !st.modelingActive && !st.renderPaused && !st.disposed && document.documentElement.dataset.apexSceneHidden !== '1';

/** Trajectoire jusqu'au plateau, ou `null` s'il est hors d'atteinte. */
function planLaunch(st: ViewportState, spool: FlyingSpool): Pick<RunInput, 'lens' | 'approach' | 'takeOver' | 'landing'> | null {
  if (!isShown(st)) return null;
  const lens = lensOf(st);
  const tops = plateTops(st);
  const until = leaveTime(spool, { width: window.innerWidth, height: window.innerHeight });
  const landing = landingTime(spool, until, (p) => plateUnder(lens, p.x, p.y, tops) !== null && isBare(st.canvas, p.x, p.y));
  if (landing === null) return null;
  const to = tossAt(spool, landing);
  const top = plateUnder(lens, to.x, to.y, tops);
  if (!top) return null;
  // Relais dès que l'essentiel du dessin est au-dessus de la vue : passé derrière un panneau, l'objet 3D y serait coupé.
  const [dx, dy] = [0.4 * spool.width, 0.4 * spool.height];
  const corners = [-dx, dx].flatMap((x) => [-dy, dy].map((y) => ({ x, y })));
  const clear = (p: { x: number; y: number }) => corners.every((c) => isBare(st.canvas, p.x + c.x, p.y + c.y));
  const takeOver = takeOverTime(spool, landing, clear) ?? landing;
  const approach = planApproach(lens, { from: tossAt(spool, takeOver), to, size: spool, top, pxGravity: TOSS_GRAVITY });
  return approach && { lens, approach, takeOver, landing };
}

/** Reprise en main : l'objet 3D se remet de face et s'efface sous la copie 2D. */
function stow(run: SpoolRun, facing: BABYLON.Quaternion) {
  const from = run.body.turn.clone();
  let age = 0;
  run.holdable = run.rests = false;
  const stage = (dt: number) => {
    age += dt;
    const k = Math.min(1, age / STOW_S);
    run.mesh.rotationQuaternion = BABYLON.Quaternion.Slerp(from, facing, k);
    [run.mesh, ...run.mesh.getChildMeshes()].forEach((m) => (m.visibility = 1 - k));
    return k < 1 ? stage : null;
  };
  run.stage = stage;
}

/** Sa place à l'écran, vue de face ; `null` derrière la caméra. */
function boxOf({ body }: SpoolRun, lens: ReturnType<typeof lensOf>) {
  const at = lens.toScreen(body.position);
  const px = 2 / lens.mmPerPx(lens.depthOf(body.position));
  return at && { x: at.x, y: at.y, width: body.half * px, height: body.radius * px };
}

/** L'Assistant devenu humain cherche une bobine à ramasser (ADR 0022) : celles qui sont posées et visibles lui sont proposées. */
function offerSpools(st: ViewportState, runs: ReadonlySet<SpoolRun>): () => void {
  const seen = (run: SpoolRun) => {
    const box = run.rests && isShown(st) ? boxOf(run, lensOf(st)) : null;
    return box && isBare(st.canvas, box.x, box.y) ? box : null;
  };
  const lift = (run: SpoolRun): boolean => {
    const lens = lensOf(st);
    const box = run.rests ? boxOf(run, lens) : null;
    if (!box) return false;
    const { x, y, width, height } = box;
    stow(run, lens.facing);
    st.droppedSpools.delete(run.mesh);
    emitApex('apex-spool-lift', { id: run.spool.id, box: { left: x - width / 2, top: y - height / 2, width, height } });
    return true;
  };
  return onApex('apex-spools-on-plate', ({ reply }) =>
    runs.forEach((run) => {
      if (!seen(run)) return;
      const claim = () => (run.claimedUntil = performance.now() + CLAIM_MS);
      reply({ id: run.spool.id, at: () => (run.rests ? boxOf(run, lensOf(st)) : null), claim, take: () => lift(run) });
    }),
  );
}

function setupRuns(st: ViewportState) {
  const { canvas, scene } = st;
  const runs = new Set<SpoolRun>();
  const obstacles = createObstacles(st);
  const remove = (run: SpoolRun) => {
    runs.delete(run);
    st.droppedSpools.delete(run.mesh);
    run.release();
    run.mesh.dispose(false, true);
  };
  const seenAt: RunInput['seenAt'] = (p) => {
    const at = lensOf(st).toScreen(p);
    return at && { ...at, shown: isBare(canvas, at.x, at.y) };
  };
  const offLaunch = onApex('apex-spool-launch', ({ spool, accept }) => {
    const plan = planLaunch(st, spool);
    if (!plan) return;
    const mesh = buildSpoolMesh(scene, spool, plan.approach.half / plan.approach.radius);
    const world = () => ({ gravity: plan.approach.gravity, tops: plateTops(st), boxes: obstacles(mesh) });
    runs.add(startRun({ ...plan, spool, mesh, world, seenAt }));
    st.droppedSpools.add(mesh);
    accept(plan.takeOver);
  });
  const observer = scene.onBeforeRenderObservable.add(() => {
    const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, MAX_STEP_S);
    for (const run of [...runs]) {
      const next = run.stage(dt);
      if (next) run.stage = next;
      else remove(run);
    }
  });
  return {
    runs,
    clear: () => [...runs].forEach(remove),
    dispose: () => {
      offLaunch();
      scene.onBeforeRenderObservable.remove(observer);
    },
  };
}

/** Bobine sous le pointeur, si aucun modèle n'est devant. */
function runUnderPointer(st: ViewportState, runs: ReadonlySet<SpoolRun>): SpoolRun | null {
  if (runs.size === 0) return null;
  const { scene } = st;
  const pick = (test: (m: BABYLON.AbstractMesh) => boolean) => scene.pick(scene.pointerX, scene.pointerY, test);
  const hit = pick((m) => m.isEnabled() && m.name.startsWith(SPOOL_MESH_PREFIX));
  const mesh = hit.hit ? hit.pickedMesh : null;
  const run = [...runs].find((r) => r.holdable && (r.mesh === mesh || r.mesh === mesh?.parent));
  if (!run) return null;
  const front = pick(uiPickPredicate(st));
  return front.hit && front.distance < hit.distance ? null : run;
}

/** Survol (curseur, textes) et reprise à la souris, lus avant la sélection des modèles. */
function setupGrab(st: ViewportState, runs: ReadonlySet<SpoolRun>) {
  const { canvas, scene, setPlateActionHint } = st;
  let hovered = false;
  let holding: number | null = null;
  const hover = (over: boolean, event?: PointerEvent) => {
    if (over && event) setPlateActionHint({ title: SPOOL_ON_PLATE_TIP.title, x: event.clientX, y: event.clientY });
    if (over === hovered) return;
    hovered = over;
    if (over) {
      canvas.dataset.apexSpool = 'hover';
      showBottomTip(SPOOL_ON_PLATE_TIP);
      return;
    }
    delete canvas.dataset.apexSpool;
    setPlateActionHint(null);
    hideBottomTip();
  };
  const grab = (run: SpoolRun, event: PointerEvent) => {
    const { spool } = run;
    const lens = lensOf(st);
    const { x, y, width, height } = boxOf(run, lens) ?? { x: event.clientX, y: event.clientY, width: spool.width, height: spool.height };
    hover(false);
    holding = event.pointerId;
    canvas.dataset.apexSpool = 'held';
    stow(run, lens.facing);
    st.droppedSpools.delete(run.mesh);
    emitApex('apex-spool-grab', {
      id: spool.id,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      box: { left: x - width / 2, top: y - height / 2, width, height },
      size: { width: spool.width, height: spool.height },
    });
  };
  /** Vrai si l'événement concerne la bobine : la scène ne doit pas le lire. */
  const read = (type: number, event: PointerEvent): boolean => {
    if (holding === event.pointerId) return true;
    if (type === BABYLON.PointerEventTypes.POINTERMOVE) {
      hover(event.buttons === 0 && runUnderPointer(st, runs) !== null, event);
      return false;
    }
    const run = type === BABYLON.PointerEventTypes.POINTERDOWN && event.button === 0 ? runUnderPointer(st, runs) : null;
    if (run) grab(run, event);
    return run !== null;
  };
  const observer = scene.onPrePointerObservable.add((info) => {
    if (read(info.type, info.event as PointerEvent)) info.skipOnPointerObservable = true;
  });
  const drop = (event: PointerEvent) => {
    if (event.pointerId !== holding) return;
    // Après la scène, qui reçoit elle aussi ce relâchement et doit encore l'ignorer.
    setTimeout(() => (holding = null), 0);
    delete canvas.dataset.apexSpool;
  };
  const ends = ['pointerup', 'pointercancel'] as const;
  ends.forEach((type) => window.addEventListener(type, drop, true));
  return () => {
    hover(false);
    scene.onPrePointerObservable.remove(observer);
    ends.forEach((type) => window.removeEventListener(type, drop, true));
  };
}

export function setupViewportSpool(st: ViewportState): void {
  const { runs, clear, dispose } = setupRuns(st);
  const offs = [
    dispose,
    setupGrab(st, runs),
    offerSpools(st, runs),
    onApex('apex-space-changed', clear),
    onApex('apex-new-project', clear),
  ];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
