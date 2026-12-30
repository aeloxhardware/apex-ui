import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import { readPlateLook, subscribePlateLook } from '@/utils/plateLook';
import { getPlates } from '@/utils/plates';
import { createScreenLine } from '../screenLine';
import { PLATE_SIZE } from './plateDims';
import { buildPlateCage, createIdlePlates, setupPlateClick } from './plateField';
import { frameHome, HOME_VIEW } from './plateGeometry';
import { fieldBounds, plateView, setupPlateSync, type PlateView } from './plateSync';
import { createPlateShadow } from './plateShadow';
import { createPlateLift } from './plateLift';
import type { ViewportState } from './viewportState';

/** Longueur des axes tracés au coin avant gauche (mm). */
export const CORNER_AXES = { x: 34, y: 34, z: 30 } as const;
const AXIS_COLORS = { x: '#ff6b6b', y: '#4dd964', z: '#6b98ff' } as const;
const SLAB_MM = 5;
const HOME_FRAMES = 24;

BABYLON.Effect.ShadersStore['flatPlateVertexShader'] = `
precision highp float;
attribute vec3 position;
uniform mat4 world;
uniform mat4 worldViewProjection;
varying vec2 vLocal;
varying vec2 vWorld;
varying float vHeight;
void main(void) {
  vLocal = position.xz;
  vec4 placed = world * vec4(position, 1.0);
  vWorld = placed.xz;
  vHeight = placed.y;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}`;
BABYLON.Effect.ShadersStore['flatPlateFragmentShader'] = `
precision highp float;
varying vec2 vLocal;
varying vec2 vWorld;
varying float vHeight;
uniform vec3 cameraPosition;
uniform vec2 uHalf;
uniform vec3 uFill;
uniform float uShadowSpan;
uniform vec2 uShadowCenter;
uniform float uInk;
uniform sampler2D shadowTex;
// Traits d'un pixel d'écran, quelle que soit la distance.
float lines(vec2 p, vec2 px, float stepMm) {
  vec2 g = abs(fract(p / stepMm - 0.5) - 0.5) * stepMm;
  vec2 cover = clamp(1.0 - g / px, 0.0, 1.0);
  float readable = 1.0 - smoothstep(stepMm * 0.2, stepMm * 0.5, max(px.x, px.y));
  return max(cover.x, cover.y) * readable;
}
void main(void) {
  vec2 p = vLocal + uHalf;
  vec2 px = fwidth(p);
  // Vu d'en dessous, le plateau est transparent : seule la grille reste, opaque et assez claire pour se détacher du fond.
  if (cameraPosition.y < vHeight) {
    float minor = lines(p, px, 10.0);
    float major = lines(p, px, 50.0);
    if (max(minor, major) < 0.5) discard;
    gl_FragColor = vec4(mix(uFill, vec3(1.0), uInk * (major < 0.5 ? 0.24 : 0.4)), 1.0);
    return;
  }
  vec3 color = uFill;
  color = mix(color, vec3(1.0), uInk * 0.075 * lines(p, px, 10.0));
  color = mix(color, vec3(1.0), uInk * 0.14 * lines(p, px, 50.0));
  float shade = texture2D(shadowTex, (vWorld - uShadowCenter) / uShadowSpan + 0.5).r;
  // Les plateaux estompés n'ont pas d'ombre : la texture est celle du plateau actif.
  gl_FragColor = vec4(color * (1.0 - 0.28 * shade * step(0.9, uInk)), 1.0);
}`;

/** `ink` : force de la grille ; les plateaux inactifs sont estompés. */
function plateMaterial(scene: BABYLON.Scene, shadow: ReturnType<typeof createPlateShadow>, fill = '#272b33', ink = 1) {
  const mat = new BABYLON.ShaderMaterial(
    `flatPlateMat${ink}`,
    scene,
    { vertex: 'flatPlate', fragment: 'flatPlate' },
    {
      attributes: ['position'],
      uniforms: ['world', 'worldViewProjection', 'cameraPosition', 'uHalf', 'uFill', 'uShadowSpan', 'uShadowCenter', 'uInk'],
      samplers: ['shadowTex'],
    },
  );
  mat.setVector2('uHalf', new BABYLON.Vector2(PLATE_SIZE.width / 2, PLATE_SIZE.depth / 2));
  mat.setColor3('uFill', BABYLON.Color3.FromHexString(fill));
  mat.setVector2('uShadowCenter', BABYLON.Vector2.Zero());
  mat.setFloat('uInk', ink);
  mat.setFloat('uShadowSpan', shadow.spanMm);
  mat.setTexture('shadowTex', shadow.texture);
  mat.backFaceCulling = false;
  return mat;
}

/** Hauteur du numéro du plateau vu de face (mm) ; étiré dans la profondeur pour paraître droit depuis la vue d'accueil. */
const NUMBER_MM = 8;

/** « 1 » au coin avant droit : numéro de la plaque. Redessiné quand la police de l'interface est chargée. */
function buildPlateNumber(scene: BABYLON.Scene, label: string, root: BABYLON.TransformNode) {
  const size = 128;
  const texture = new BABYLON.DynamicTexture('flatPlateNumber', size, scene, true);
  texture.hasAlpha = true;
  let text = label;
  const draw = () => {
    const ctx = texture.getContext() as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, size, size);
    ctx.font = `600 ${size * 0.9}px Oxanium, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(text, size / 2, size / 2);
    texture.update();
  };
  draw();
  void document.fonts.load('600 32px Oxanium').then(() => !scene.isDisposed && draw());
  const mat = new BABYLON.StandardMaterial('flatPlateNumberMat', scene);
  mat.disableLighting = true;
  mat.emissiveColor = BABYLON.Color3.White();
  mat.opacityTexture = texture;
  mat.alpha = 0.62;
  const depth = NUMBER_MM / Math.cos(HOME_VIEW.beta);
  const mesh = BABYLON.MeshBuilder.CreateGround('flatPlateNumber', { width: NUMBER_MM, height: depth }, scene);
  mesh.material = mat;
  mesh.isPickable = false;
  mesh.position.set(PLATE_SIZE.width / 2 - 13, 0.1, -PLATE_SIZE.depth / 2 + 9);
  mesh.parent = root;
  return {
    mesh,
    write: (next: string) => {
      text = next;
      draw();
    },
  };
}

/** Plateau, bord, chant et axes, sous un même nœud : `root` tourne avec le plateau (axe C) en Prévisualisation. */
function buildPlate(st: ViewportState) {
  const { scene, originAxesRoot, PLATE_SURFACE_Y, modelsRef, droppedSpools } = st;
  const root = new BABYLON.TransformNode('flatPlateRoot', scene);
  root.parent = originAxesRoot;
  root.position.y = 0.1;
  const casters = () => [...modelsRef.current, ...droppedSpools];
  const shadow = createPlateShadow(scene, PLATE_SURFACE_Y, Math.max(PLATE_SIZE.width, PLATE_SIZE.depth) * 1.5, casters);

  const top = BABYLON.MeshBuilder.CreateGround('flatPlate', { width: PLATE_SIZE.width, height: PLATE_SIZE.depth }, scene);
  top.material = plateMaterial(scene, shadow);
  top.isPickable = false;
  top.parent = root;

  const slab = BABYLON.MeshBuilder.CreateBox('flatPlateSlab', { width: PLATE_SIZE.width, depth: PLATE_SIZE.depth, height: SLAB_MM }, scene);
  const slabMat = new BABYLON.StandardMaterial('flatPlateSlabMat', scene);
  slabMat.disableLighting = true;
  slabMat.emissiveColor = BABYLON.Color3.FromHexString('#1b1e25');
  slab.material = slabMat;
  slab.isPickable = false;
  slab.position.y = -SLAB_MM / 2 - 1; // 1 mm sous le dessus : plus près, les deux faces scintillent en dézoomant
  slab.parent = root;
  // L'épaisseur du plateau boucherait la vue par en dessous : elle n'est dessinée que vue d'au-dessus.
  const hideFromBelow = scene.onBeforeRenderObservable.add(() => {
    const above = (scene.activeCamera?.globalPosition.y ?? 0) >= top.getAbsolutePosition().y;
    if (slab.isEnabled(false) !== above) slab.setEnabled(above);
  });
  root.onDisposeObservable.addOnce(() => scene.onBeforeRenderObservable.remove(hideFromBelow));

  const [w, d] = [PLATE_SIZE.width / 2, PLATE_SIZE.depth / 2];
  const at = (x: number, y: number, z: number) => new BABYLON.Vector3(x, y, z);
  const line = (name: string, points: BABYLON.Vector3[], color: string, widthPx: number) => {
    const mesh = createScreenLine(scene, name, points, BABYLON.Color3.FromHexString(color), widthPx);
    mesh.parent = root;
  };
  line('flatPlateEdge', [at(-w, 0, -d), at(w, 0, -d), at(w, 0, d), at(-w, 0, d), at(-w, 0, -d)], '#7b828e', 1.4);
  const corner = at(-w, 0.1, -d);
  line('flatPlateAxisX', [corner, at(-w + CORNER_AXES.x, 0.1, -d)], AXIS_COLORS.x, 2.6);
  line('flatPlateAxisY', [corner, at(-w, 0.1, -d + CORNER_AXES.y)], AXIS_COLORS.y, 2.6);
  line('flatPlateAxisZ', [corner, at(-w, CORNER_AXES.z, -d)], AXIS_COLORS.z, 2.6);
  const number = buildPlateNumber(scene, '1', root);
  const cage = buildPlateCage(scene, root);
  const idle = createIdlePlates(scene, {
    material: plateMaterial(scene, shadow, '#30343d', 0.55),
    number: (label, parent) => {
      const { mesh } = buildPlateNumber(scene, label, parent);
      mesh.parent = parent;
      return mesh;
    },
  });
  /** Met le plateau actif à sa place, avec son numéro, et les autres autour. */
  const show = (view: PlateView) => {
    const { slots, active } = getPlates();
    root.position.x = view.origin.x;
    root.position.z = view.origin.z;
    number.write(String(slots.indexOf(active) + 1));
    cage.setEnabled(view.field);
    (top.material as BABYLON.ShaderMaterial).setVector2('uShadowCenter', new BABYLON.Vector2(view.origin.x, view.origin.z));
    shadow.center(view.origin.x, view.origin.z);
    idle.rebuild(getPlates(), view.field);
  };
  /** Hauteur de chaque plateau pendant qu'il se soulève ou retombe. */
  const place = (heightOf: (slot: number) => number) => {
    root.position.y = 0.1 + heightOf(getPlates().active);
    idle.setHeights(heightOf);
  };
  return { root, shadow, show, place, idle };
}

interface CameraStamp {
  alpha: number;
  beta: number;
  radius: number;
  fov: number;
  shiftX: number;
  shiftY: number;
  x: number;
  y: number;
  z: number;
}

function stampOf(st: ViewportState): CameraStamp {
  const { camera, lensShift } = st;
  const { alpha, beta, radius, fov, target } = camera;
  return { alpha, beta, radius, fov, shiftX: lensShift.x, shiftY: lensShift.y, x: target.x, y: target.y, z: target.z };
}

const sameStamp = (a: CameraStamp, b: CameraStamp) =>
  (Object.keys(a) as (keyof CameraStamp)[]).every((key) => Math.abs(a[key] - b[key]) < 1e-3);

function applyStamp(st: ViewportState, s: CameraStamp) {
  const { camera, lensShift } = st;
  camera.fov = s.fov;
  lensShift.x = s.shiftX;
  lensShift.y = s.shiftY;
  camera.target.set(s.x, s.y, s.z);
  camera.alpha = s.alpha;
  camera.beta = s.beta;
  camera.radius = s.radius;
}

/** Vue d'origine : recalculée quand la place change, tant que l'utilisateur n'a pas bougé la caméra. */
function setupHomeView(st: ViewportState) {
  const { camera, engine, scene, PLATE_SURFACE_Y } = st;
  let framedAt = '';
  let home: CameraStamp | null = null;
  let flight: { from: CameraStamp; frame: number } | null = null;

  const homeStamp = (): CameraStamp | null => {
    const look = readPlateLook();
    if (look.kind !== 'flat') return null;
    const px = engine.getHardwareScalingLevel();
    const view = { width: engine.getRenderWidth() * px, height: engine.getRenderHeight() * px };
    const bounds = fieldBounds(st);
    const f = frameHome({ ...PLATE_SIZE, width: bounds.width, depth: bounds.depth }, view, look.margins, bounds.cage);
    return {
      alpha: HOME_VIEW.alpha,
      beta: HOME_VIEW.beta,
      radius: HOME_VIEW.distance,
      fov: f.fov,
      shiftX: f.shiftX,
      shiftY: f.shiftY,
      x: bounds.x,
      y: PLATE_SURFACE_Y,
      z: bounds.z,
    };
  };
  const goHome = (animated: boolean) => {
    home = homeStamp();
    if (!home) return;
    camera.inertialAlphaOffset = camera.inertialBetaOffset = 0;
    if (!animated) {
      flight = null;
      applyStamp(st, home);
      return;
    }
    // Le plus court chemin autour du plateau, quel que soit le nombre de tours déjà faits.
    camera.alpha = HOME_VIEW.alpha + Math.atan2(Math.sin(camera.alpha - HOME_VIEW.alpha), Math.cos(camera.alpha - HOME_VIEW.alpha));
    flight = { from: stampOf(st), frame: 0 };
  };
  const observer = scene.onBeforeRenderObservable.add(() => {
    if (st.modelingActive || !home) return;
    const key = `${engine.getRenderWidth()}x${engine.getRenderHeight()} ${JSON.stringify(margins())}`;
    if (key !== framedAt) {
      const wasHome = framedAt === '' || flight !== null || sameStamp(stampOf(st), home);
      framedAt = key;
      if (wasHome) goHome(false);
    }
    if (!flight) return;
    flight.frame += engine.getDeltaTime() / (1000 / 60);
    const t = Math.min(1, flight.frame / HOME_FRAMES);
    const e = 1 - (1 - t) ** 3;
    const mixed = { ...home };
    for (const k of Object.keys(mixed) as (keyof CameraStamp)[]) mixed[k] = flight.from[k] + (home[k] - flight.from[k]) * e;
    applyStamp(st, mixed);
    if (t >= 1) flight = null;
  });
  const margins = () => {
    const look = readPlateLook();
    return look.kind === 'flat' ? look.margins : null;
  };
  return { goHome, dispose: () => scene.onBeforeRenderObservable.remove(observer) };
}

/** Affiche le disque de verre ou le plateau du profil, selon le thème. */
function createPlateSwitch(st: ViewportState, plateRoot: BABYLON.TransformNode, goHome: (animated: boolean) => void, glassFov: number) {
  const { backdrop, blurRT, camera, glassDisc, outline, topOutline, scene } = st;
  const glassParts = [backdrop, glassDisc, outline, topOutline, ...scene.meshes.filter((m) => m.name.startsWith('originAxis'))];
  const show = (flat: boolean) => {
    st.flatPlate = flat;
    glassParts.forEach((mesh) => mesh.setEnabled(!flat && (mesh !== backdrop || !st.modelingActive)));
    plateRoot.setEnabled(flat);
    blurRT.refreshRate = flat ? 0 : 1; // le flou ne sert qu'au verre
    st.updatePlateActionVisibility();
    st.updateHighlight();
    if (flat) goHome(false);
  };
  const follow = () => {
    const flat = readPlateLook().kind === 'flat';
    if (flat === st.flatPlate) return;
    show(flat);
    if (flat) return;
    camera.fov = glassFov;
    st.handleSetView(new CustomEvent('view', { detail: { view: '' } }));
  };
  return { show, follow };
}

/** Bascule entre le disque de verre et le plateau à la forme du profil, en direct. */
export function setupViewportFlatPlate(st: ViewportState) {
  const { backdrop, camera, volumeRoot } = st;
  const glassFov = camera.fov;
  const plate = buildPlate(st);
  const homeView = setupHomeView(st);
  const plateSwitch = createPlateSwitch(st, plate.root, homeView.goHome, glassFov);
  plateSwitch.show(readPlateLook().kind === 'flat');
  const unsubscribe = subscribePlateLook(plateSwitch.follow);
  // Vue d'origine reprise quand un plateau est ajouté ou retiré (pas quand on en choisit un autre).
  const offSync = setupPlateSync(st, (view, plateSetChanged) => {
    plate.show(view);
    lift.retarget(view.field);
    if (plateSetChanged && view.field) homeView.goHome(true);
  });
  const lift = createPlateLift(st, plate.place);
  const click = setupPlateClick(st, () => plateView(st).field);

  // Modélisation garde son champ et sa grille ; au retour, le plateau reprend sa vue d'origine.
  let wasModeling = false;
  st.onPlateModeChanged = (modeling) => {
    if (!st.flatPlate) return;
    if (modeling) camera.fov = glassFov;
    else {
      backdrop.setEnabled(false);
      if (wasModeling) homeView.goHome(false);
    }
    wasModeling = modeling;
  };
  const offReset = onApex('apex-reset-camera', () => {
    if (st.flatPlate && !st.modelingActive) homeView.goHome(true);
  });
  volumeRoot.onDisposeObservable.addOnce(() => {
    unsubscribe();
    offSync();
    lift.dispose();
    st.scene.onPointerObservable.remove(click);
    plate.idle.clear();
    offReset();
    homeView.dispose();
    plate.shadow.dispose();
  });
}
