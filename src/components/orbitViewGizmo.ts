/**
 * Gizmo de vue orbitale : trois anneaux nus (sans graduation, sans lettre, sans poignée) autour du croisement
 * des trois axes, centre de l'orbite. Cliquer un anneau choisit l'axe : deux flèches de rotation apparaissent alors sur l'anneau, côté caméra,
 * pour choisir le sens (les deux autres anneaux disparaissent). Cliquer une flèche lance l'orbite AUTOMATIQUE autour de l'axe, dans ce sens, à vitesse
 * constante, à partir de l'orientation courante (rien n'est aligné), jusqu'à la prochaine interaction (clic dans la
 * vue, molette, touche, ou changement de vue par le ViewCube). La vue n'est jamais verrouillée. Le bouton « Vue orbitale » du
 * ViewCube l'ouvre et le ferme (événement `apex-orbit-view-mode`).
 *
 * Axes et couleurs de l'application : X rouge, Y (vertical) bleu, Z vert, comme le gizmo de rotation.
 */
import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import { followOrbit, frontAngle, orbitAngles } from './viewport/orbitMath';
import { screenSize } from '@/utils/screenSize';

const RING_SIZE = 0.3; // rayon des anneaux, en part de la distance caméra-pivot
const PICK_TOLERANCE_PX = 12;
/** Vitesse de l'orbite automatique : un tour en ~12 s. */
const ORBIT_SPEED = 0.5; // rad/s
const STEPS = 72;
const TAU = 2 * Math.PI;
/** Sens de rotation des deux flèches (−1 : sens inverse du repère direct de l'axe, +1 : sens direct). */
const ARROW_DIRS = [-1, 1] as const;
const ARROW_GAP = 0.3; // écart angulaire de chaque flèche au point de l'anneau le plus proche de la caméra
const ARROW_PICK_PX = 24;

const AXES: { axis: BABYLON.Vector3; color: BABYLON.Color3 }[] = [
  { axis: new BABYLON.Vector3(1, 0, 0), color: new BABYLON.Color3(1, 0, 0) },
  { axis: new BABYLON.Vector3(0, 1, 0), color: new BABYLON.Color3(0, 0, 1) },
  { axis: new BABYLON.Vector3(0, 0, 1), color: new BABYLON.Color3(0, 1, 0) },
];

interface OrbitRing {
  axis: BABYLON.Vector3;
  u: BABYLON.Vector3;
  v: BABYLON.Vector3;
  root: BABYLON.TransformNode;
  material: BABYLON.StandardMaterial;
  color: BABYLON.Color3;
}

const brighter = (c: BABYLON.Color3) => new BABYLON.Color3(Math.min(1, c.r + 0.35), Math.min(1, c.g + 0.35), Math.min(1, c.b + 0.35));

export class OrbitViewGizmo {
  private readonly layer: BABYLON.UtilityLayerRenderer;
  private readonly rings: OrbitRing[];
  private readonly offMode: () => void;
  private readonly pointerObserver: BABYLON.Nullable<BABYLON.Observer<BABYLON.PointerInfo>>;
  private readonly renderObserver: BABYLON.Nullable<BABYLON.Observer<BABYLON.Scene>>;
  private readonly offViewEvents: (() => void)[];
  private readonly onKey = () => this.stop();
  private active = false;
  private selected = -1; // axe en cours d'orbite (-1 : aucun)
  private direction = 1;
  private orbiting = false; // vrai une fois le sens choisi par une flèche
  private hover = -1;
  private hoverArrow = 0; // flèche sous le pointeur (−1 / +1), 0 : aucune
  private frontTheta = 0;
  private readonly arrows: { mesh: BABYLON.Mesh; material: BABYLON.StandardMaterial }[];

  constructor(
    private readonly scene: BABYLON.Scene,
    private readonly camera: BABYLON.ArcRotateCamera,
    /** Croisement des trois axes de la vue courante : centre des anneaux et de l'orbite. */
    private readonly pivot: () => BABYLON.Vector3,
  ) {
    this.layer = new BABYLON.UtilityLayerRenderer(scene);
    this.rings = AXES.map(({ axis, color }, i) => this.buildRing(axis, color, i));
    this.arrows = ARROW_DIRS.map((_, i) => this.buildArrow(i));
    this.setVisible(false);
    this.offMode = onApex('apex-orbit-view-mode', ({ enabled }) => this.setActive(enabled));
    this.pointerObserver = scene.onPointerObservable.add((info, state) => this.onPointer(info, state), undefined, true);
    this.renderObserver = scene.onBeforeRenderObservable.add(() => this.onFrame());
    // Un changement de vue demandé ailleurs (ViewCube, accueil) est une interaction : l'orbite s'arrête.
    this.offViewEvents = [
      onApex('apex-set-camera-custom', () => this.stop()),
      onApex('apex-set-camera-view', () => this.stop()),
      onApex('apex-reset-camera', () => this.stop()),
    ];
    window.addEventListener('keydown', this.onKey);
  }

  dispose() {
    this.offMode();
    window.removeEventListener('keydown', this.onKey);
    this.offViewEvents.forEach((off) => off());
    this.scene.onPointerObservable.remove(this.pointerObserver);
    this.scene.onBeforeRenderObservable.remove(this.renderObserver);
    this.setCursor('');
    this.layer.dispose();
  }

  private buildRing(axis: BABYLON.Vector3, color: BABYLON.Color3, index: number): OrbitRing {
    const uscene = this.layer.utilityLayerScene;
    const reference = Math.abs(axis.y) > 0.9 ? new BABYLON.Vector3(1, 0, 0) : new BABYLON.Vector3(0, 1, 0);
    const u = BABYLON.Vector3.Cross(axis, reference).normalize();
    const v = BABYLON.Vector3.Cross(axis, u).normalize();
    const w = BABYLON.Vector3.Cross(u, v);
    const rotation = new BABYLON.Matrix();
    BABYLON.Matrix.FromValuesToRef(u.x, u.y, u.z, 0, v.x, v.y, v.z, 0, w.x, w.y, w.z, 0, 0, 0, 0, 1, rotation);
    const root = new BABYLON.TransformNode(`orbitViewRing${index}`, uscene);
    root.rotationQuaternion = BABYLON.Quaternion.FromRotationMatrix(rotation);

    const path = Array.from(
      { length: STEPS + 1 },
      (_, i) => new BABYLON.Vector3(Math.cos((i * TAU) / STEPS), Math.sin((i * TAU) / STEPS), 0),
    );
    const tube = BABYLON.MeshBuilder.CreateTube(`orbitViewTube${index}`, { path, radius: 0.018, tessellation: 8 }, uscene);
    const material = new BABYLON.StandardMaterial(`orbitViewMat${index}`, uscene);
    material.disableLighting = true;
    material.emissiveColor = color;
    tube.material = material;
    tube.parent = root;
    tube.isPickable = false;
    return { axis, u, v, root, material, color };
  }

  private buildArrow(index: number) {
    const uscene = this.layer.utilityLayerScene;
    const mesh = BABYLON.MeshBuilder.CreateCylinder(
      `orbitViewArrow${index}`,
      { height: 0.22, diameterTop: 0, diameterBottom: 0.16, tessellation: 16 },
      uscene,
    );
    mesh.bakeTransformIntoVertices(BABYLON.Matrix.RotationX(Math.PI / 2)); // pointe le long de +Z (setDirection)
    const material = new BABYLON.StandardMaterial(`orbitViewArrowMat${index}`, uscene);
    material.disableLighting = true;
    mesh.material = material;
    mesh.isPickable = false;
    mesh.setEnabled(false);
    return { mesh, material };
  }

  private setVisible(visible: boolean) {
    for (const ring of this.rings) ring.root.setEnabled(visible);
    if (!visible) for (const arrow of this.arrows) arrow.mesh.setEnabled(false);
  }

  /** Pose les deux flèches de sens sur l'anneau choisi, de part et d'autre de son point le plus proche de la caméra. */
  private placeArrows(scale: number) {
    const ring = this.rings[this.selected];
    for (const arrow of this.arrows) arrow.mesh.setEnabled(!!ring && !this.orbiting);
    if (!ring || this.orbiting) return;
    const toCamera = this.camera.position.subtract(this.pivot());
    this.frontTheta = frontAngle(BABYLON.Vector3.Dot(toCamera, ring.u), BABYLON.Vector3.Dot(toCamera, ring.v), this.frontTheta);
    ARROW_DIRS.forEach((dir, k) => {
      const arrow = this.arrows[k];
      if (!arrow) return;
      const a = this.frontTheta + dir * ARROW_GAP;
      const radial = ring.u.scale(Math.cos(a)).add(ring.v.scale(Math.sin(a)));
      const tangent = ring.u
        .scale(-Math.sin(a))
        .add(ring.v.scale(Math.cos(a)))
        .scale(dir);
      arrow.mesh.position.copyFrom(this.pivot()).addInPlace(radial.scale(scale));
      arrow.mesh.scaling.setAll(scale);
      arrow.mesh.setDirection(tangent);
      const lit = dir === this.hoverArrow || (this.orbiting && dir === this.direction);
      arrow.material.emissiveColor = lit ? brighter(ring.color) : BABYLON.Color3.White();
    });
  }

  /** Distance de la caméra au pivot : les anneaux gardent la même taille apparente. */
  private pivotDistance() {
    return BABYLON.Vector3.Distance(this.camera.position, this.pivot());
  }

  /** Flèche de sens sous le pointeur (−1 / +1), ou 0. */
  private pickArrow(): number {
    if (this.selected < 0 || this.orbiting) return 0;
    const { width, height } = screenSize(this.scene.getEngine());
    const viewport = this.camera.viewport.toGlobal(width, height);
    let best = 0;
    let bestGap = ARROW_PICK_PX;
    ARROW_DIRS.forEach((dir, k) => {
      const arrow = this.arrows[k];
      if (!arrow) return;
      const p = BABYLON.Vector3.Project(arrow.mesh.position, BABYLON.Matrix.Identity(), this.scene.getTransformMatrix(), viewport);
      const gap = Math.hypot(p.x - this.scene.pointerX, p.y - this.scene.pointerY);
      if (gap < bestGap) {
        best = dir;
        bestGap = gap;
      }
    });
    return best;
  }

  private setActive(enabled: boolean) {
    this.active = enabled;
    this.hover = -1;
    this.hoverArrow = 0;
    this.setVisible(enabled);
    if (!enabled) {
      this.stop();
      this.setCursor('');
    }
  }

  /** Arrête l'orbite (prochaine interaction) ; les anneaux restent affichés pour en choisir un autre. */
  private stop() {
    this.selected = -1;
    this.orbiting = false;
    this.hoverArrow = 0;
  }

  private onFrame() {
    if (!this.active) return;
    this.advance();
    const scale = this.pivotDistance() * RING_SIZE;
    this.rings.forEach((ring, i) => {
      ring.root.position.copyFrom(this.pivot());
      ring.root.scaling.setAll(scale);
      // Axe choisi : les deux autres anneaux disparaissent ; sens choisi : tout le gizmo disparaît.
      ring.root.setEnabled(!this.orbiting && (this.selected < 0 || i === this.selected));
      const lit = i === this.selected || (this.selected < 0 && i === this.hover);
      ring.material.emissiveColor = lit ? brighter(ring.color) : ring.color;
    });
    this.placeArrows(scale);
  }

  private setCursor(cursor: string) {
    const canvas = this.scene.getEngine().getRenderingCanvas();
    if (canvas) canvas.style.cursor = cursor;
  }

  /** Anneau sous le pointeur (à `PICK_TOLERANCE_PX` près), ou -1. */
  private pickRing(): number {
    if (this.orbiting) return -1; // gizmo masqué pendant l'orbite
    const ray = this.scene.createPickingRay(this.scene.pointerX, this.scene.pointerY, BABYLON.Matrix.Identity(), this.camera);
    const distance = this.pivotDistance();
    const radius = distance * RING_SIZE;
    const height = screenSize(this.scene.getEngine()).height || 1;
    const tolerance = PICK_TOLERANCE_PX * ((2 * distance * Math.tan(this.camera.fov / 2)) / height);
    let best = -1;
    let bestGap = Infinity;
    this.rings.forEach((ring, i) => {
      if (this.selected >= 0 && i !== this.selected) return; // anneau masqué : il ne capte plus rien
      const denom = BABYLON.Vector3.Dot(ray.direction, ring.axis);
      if (Math.abs(denom) < 1e-6) return;
      const t = BABYLON.Vector3.Dot(this.pivot().subtract(ray.origin), ring.axis) / denom;
      if (t < 0) return;
      const local = ray.origin.add(ray.direction.scale(t)).subtract(this.pivot());
      const gap = Math.abs(Math.hypot(BABYLON.Vector3.Dot(local, ring.u), BABYLON.Vector3.Dot(local, ring.v)) - radius);
      if (gap <= tolerance && gap < bestGap) {
        best = i;
        bestGap = gap;
      }
    });
    return best;
  }

  /** Un pas d'orbite autour de l'axe choisi ; au pôle (pas de roulis), la caméra repart dans l'autre sens. */
  private advance() {
    const ring = this.rings[this.selected];
    if (!ring || !this.orbiting) return;
    const dt = Math.min(this.scene.getEngine().getDeltaTime(), 100) / 1000;
    const next = orbitAngles(this.camera.alpha, this.camera.beta, ring.axis, this.direction * ORBIT_SPEED * dt);
    if (next.clamped) this.direction = -this.direction;
    const target = followOrbit(this.camera.target, this.pivot(), this.camera, next);
    this.camera.target.set(target.x, target.y, target.z);
    this.camera.alpha = next.alpha;
    this.camera.beta = next.beta;
  }

  private onPointer(info: BABYLON.PointerInfo, state: BABYLON.EventState) {
    if (!this.active) return;
    const type = info.type;
    if (type === BABYLON.PointerEventTypes.POINTERMOVE) {
      this.onHover();
    } else if (type === BABYLON.PointerEventTypes.POINTERDOWN && (info.event as PointerEvent).button === 0) {
      // Un clic sur le gizmo ne désélectionne pas le modèle.
      if (this.onLeftClick()) state.skipNextObservers = true;
    } else if (type === BABYLON.PointerEventTypes.POINTERWHEEL) {
      this.stop();
    }
  }

  private onHover() {
    this.hoverArrow = this.pickArrow();
    this.hover = this.hoverArrow !== 0 ? -1 : this.pickRing();
    this.setCursor(this.hover >= 0 || this.hoverArrow !== 0 ? 'pointer' : '');
  }

  /** Vrai si le clic a porté sur le gizmo (flèche de sens ou anneau). */
  private onLeftClick(): boolean {
    const arrow = this.pickArrow();
    if (arrow !== 0) {
      // flèche de sens : l'orbite démarre dans ce sens
      this.direction = arrow;
      this.orbiting = true;
      return true;
    }
    const ring = this.pickRing();
    if (ring < 0) {
      this.stop(); // clic dans la vue : interaction ordinaire, la caméra suit la souris
      return false;
    }
    if (ring !== this.selected) {
      // nouvel axe : on attend le choix du sens
      this.selected = ring;
      this.orbiting = false;
    }
    return true;
  }
}
