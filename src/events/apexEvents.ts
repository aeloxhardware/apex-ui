import type { PlacementCommand } from '@/utils/alignBoxes';
import type { Measure } from '@/utils/measure';
import type { ReliefSettings } from '@/utils/objectTools';
import type { BooleanOp } from '@/utils/solids';
import type { AssistantReply, SliceHudWarning, SliceStep } from '@/utils/assistantSlice';
import type { ParsedGCode } from '@/components/gcodeTypes';
import type { CutPlaneParams, PartPlacement } from '@/utils/cutPlane';
import type { PlateView } from '@/utils/explorer/human/plateGround';
import type { FixKind, ModelReport } from '@/utils/explorer/modelReport';
import type { PlatePart } from '@/utils/plateStl';
import type { FlyingSpool, ScreenBox } from '@/utils/spoolToss';

/**
 * Bus d'événements d'Apex : le SEUL endroit où existent les noms `apex-*` et le type de leur `detail`.
 * L'interface n'a ni store ni contexte partagé entre le viewport et les panneaux (cf. docs/ARCHITECTURE.md) : ils se
 * parlent par ces événements. `emitApex` / `onApex` les rendent vérifiés à la compilation (nom inconnu, mauvais
 * `detail`). Ajouter un événement = l'ajouter ici ; `check-quality` refuse tout `new CustomEvent('apex-…')` ou
 * `addEventListener('apex-…')` en dehors de ce fichier (dette existante : scripts/quality-baseline.json).
 */

/** La bobine que tient l'utilisateur : son centre et sa taille à l'écran (px). */
export interface HeldSpool {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
/** Une bobine posée sur le plateau, que l'Assistant devenu humain peut ramasser (ADR 0022). */
export interface PlateSpool {
  id: string;
  /** Sa place à l'écran ; `null` : cachée, partie ou reprise. */
  at: () => { x: number; y: number; width: number; height: number } | null;
  /** Il vient la chercher : elle l'attend encore un instant avant de disparaître. */
  claim: () => void;
  /** Il l'a en main ; faux si elle n'est plus là. */
  take: () => boolean;
}

/** Un clic droit, ou un appui long du doigt, dans la vue 3D. */
export interface ContextMenuRequest {
  /** Point de la fenêtre (px). */
  x: number;
  y: number;
  over: 'object' | 'plate' | 'empty';
  /** Modèle sous le pointeur, et l'unité dans laquelle son fichier est lu. */
  model: { name: string; unit: 'mm' | 'in' } | null;
  /** Doigt encore posé (appui long), qui peut glisser dans le menu ; `null` : clic de souris. */
  pointerId: number | null;
}

type Vec3 = { x: number; y: number; z: number };
type SubMesh = { id: string; name: string; color: string };
type Tooltip = { title: string; desc: string };
type SketchPlaneRef = { kind: 'axis'; plane: string } | { kind: 'face'; origin: Vec3; normal: Vec3 };

export interface ApexEventMap {
  // --- Boîte de tranchage : l'Assistant réduit sa hauteur pour ne pas la recouvrir (`bottom` : son bas à l'écran, px ; null : fermée ; `viewport` : hauteur de la fenêtre) ---
  'apex-slicing-box': { bottom: number | null; left: number; viewport: number; screenWidth: number };
  // --- Panneau posé au coin inférieur gauche de la vue 3D (liste des régions) : l'Assistant, qui y a sa place, se décale vers le haut (`height` : sa hauteur, px ; 0 : absent) ---
  'apex-corner-panel': { height: number };
  // --- Assistant en promenade (ADR 0012) : il demande à la vue 3D où sont les modèles (réponse immédiate, rien si elle est cachée), en fait
  // scanner un (`done` à la fin, null s'il a disparu), puis corriger un défaut quand l'utilisateur clique ---
  'apex-explorer-look': { reply: (models: { id: number; box: { x: number; y: number; width: number; height: number } }[]) => void };
  /** Devenu humain, il s'accroche au plateau actif (ADR 0022) : sa place à l'écran ; pas de réponse s'il est caché. */
  'apex-explorer-plate': { reply: (plate: PlateView) => void };
  /** `trace` : à chaque image, le contour éclairé du modèle, à l'écran, d'un bord à l'autre. */
  'apex-explorer-scan': {
    id: number;
    seconds: number;
    trace: (rim: readonly { x: number; y: number }[]) => void;
    done: (report: ModelReport | null) => void;
  };
  /** Où il est et sa vitesse (px, px/s), à chaque image ; `null` : rentré. Il laisse un sillage dans la fumée des explosions (ADR 0018). */
  'apex-explorer-move': {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    /** Devenu humain, le bouclier qu'il tend (ADR 0022) : sa place, sa face (unitaire), son rayon, et 1 une fois ouvert. */
    wall?: { x: number; y: number; nx: number; ny: number; radius: number; strength: number } | null;
  } | null;
  /** Une explosion va s'allumer là dans `seconds` ; `reach` : portée du feu (px). */
  'apex-blast': { x: number; y: number; reach: number; seconds: number };
  /** Panneau de développeur : éteint ces propulseurs (gauche, droite) ; `human` : rien ne repart et il devient humain (ADR 0022) ; `rebuild` : chances de démontage d'un seul réacteur éteint (0 à 1) ; `accept` : l'Assistant est là et s'en charge. */
  'apex-explorer-break': {
    dead: readonly [boolean, boolean];
    human?: boolean | undefined;
    rebuild?: number | undefined;
    accept: () => void;
  };
  /** Fumée d'explosion en ce point de la fenêtre (0 à 1) ; pas de réponse : aucune explosion. */
  'apex-smoke-probe': { x: number; y: number; reply: (thickness: number) => void };
  'apex-explorer-fix': { id: number; fix: FixKind; done: (ok: boolean) => void };
  // --- Ordres donnés à l'Assistant : celui qui peut exécuter répond par `reply`, avec la phrase à dire (rien : personne n'écoute) ---
  'apex-assistant-slice': { step: SliceStep; reply: AssistantReply };
  /** Avertissement affiché à côté de l'Assistant ; `null` : à retirer. */
  'apex-assistant-slice-warning': SliceHudWarning | null;
  'apex-assistant-space': { space: string; reply: (said: string) => void };
  'apex-assistant-viewport': { tool: string; args: Record<string, unknown>; reply: (said: string) => void };
  // --- Espaces et rideau de transition ---
  'apex-space-changed': { space: string };
  'apex-space-transition': { label: string; onCovered?: () => void; instant?: boolean };
  'apex-entering-modeling': void;
  'apex-leaving-modeling': void;
  'apex-entering-preview': void;
  'apex-entering-preview-with-file': { file: File };
  'apex-preview-toggled': { active: boolean };
  'apex-preview-morph-done': void;
  'apex-preview-tab-changed': { tab: string };
  'apex-mode-changed': { mode: 'modeling' | 'slicer' };
  'apex-home-ready': void;
  /** Le splash est fini et la fenêtre est révélée (émis par le processus principal, electron/main.cjs). */
  'apex-splash-done': void;
  'apex-viewport-ready': void;
  /** Demande d'ouvrir l'espace Préparation (comme un clic sur son onglet, rideau compris) : boutons de l'Accueil. */
  'apex-go-prepare': void;
  'apex-render-pause': { paused: boolean };
  /** Avancement de l'ouverture d'un projet (0 à 1, avec son libellé) ; null = terminé. */
  'apex-project-opening': { label: string; value: number } | null;
  /** Fichier du projet en cours a changé (ouverture, « Enregistrer sous », nouveau projet) ; null = projet sans fichier. */
  'apex-project-path': { path: string | null };
  /** Le projet a des modifications non enregistrées (true), ou vient d'être enregistré ou ouvert (false). */
  'apex-project-dirty': { dirty: boolean };
  /** Nouveau projet : le plateau, le G-code affiché et leurs historiques sont vidés. */
  'apex-new-project': void;
  /** Ouverture d'un projet : son G-code remplace celui affiché (null : le projet n'en contient pas). `done(false)` : illisible. */
  'apex-project-gcode': { file: File | null; handled: boolean; done: (loaded: boolean) => void };
  'apex-gcode-loading': { active: boolean; label?: string };
  'apex-shutdown-begin': void;
  'apex-shutdown-started': void;
  'apex-shutdown-3d': void;
  'apex-shutdown-message': { text?: string };
  'apex-shutdown-curtain-ready': void;
  'apex-close-requested': void;
  // --- Modèles du plateau ---
  /** Ouvrir le sélecteur de modèles (émis par le processus principal, avec le geste utilisateur). */
  'apex-pick-models': void;
  'apex-import-model': File;
  'apex-import-model-settled': void;
  'apex-arrange-models': void;
  /** Dispose seulement les modèles sélectionnés ; les autres restent en place et servent d'obstacles. */
  'apex-arrange-selection': void;
  /** Fin d'une disposition (modèles déplacés ou non) : l'historique en prend la pose finale. */
  'apex-arrange-finished': void;
  /** Verrouille la sélection (la disposition automatique la laisse en place) ou la déverrouille si elle l'est déjà. */
  'apex-toggle-lock-models': void;
  /**
   * Bobine lâchée hors de l'AMS (SpoolOutLayer) : si le plateau est dans sa trajectoire, la vue 3D appelle `accept` pendant
   * l'événement, avec l'instant du vol (s) où elle prend le relais du dessin.
   */
  'apex-spool-launch': { spool: FlyingSpool; accept: (takeOver: number) => void };
  /** Juste avant, si l'Assistant est en promenade sur sa trajectoire : il l'abat à l'instant `at` du vol (s), et elle n'ira pas plus loin. */
  'apex-spool-threat': {
    toss: FlyingSpool;
    shoot: (at: number) => void;
    /** Devenu humain, il l'attrape à cet instant du vol (ADR 0022). */
    take: (at: number) => void;
  };
  /** Bobine tenue par l'utilisateur, à chaque mouvement ; `null` : lâchée. */
  'apex-spool-held': HeldSpool | null;
  /** Bobine dans les mains de l'Assistant devenu humain, à chaque image : son centre et son inclinaison ; `isDone` : il la rend à l'AMS. */
  'apex-spool-carried': { id: string; x: number; y: number; tilt: number; isDone: boolean };
  /** L'Assistant devenu humain cherche une bobine à ramasser : la vue 3D répond pour chacune de celles qui sont posées. */
  'apex-spools-on-plate': { reply: (spool: PlateSpool) => void };
  /** Il vient de ramasser celle-ci : `box`, sa place à l'écran. */
  'apex-spool-lift': { id: string; box: ScreenBox };
  /** Bobine reprise à la souris sur le plateau : `box` sa place à l'écran, `size` sa taille en main (px). */
  'apex-spool-grab': { id: string; pointerId: number; x: number; y: number; box: ScreenBox; size: { width: number; height: number } };
  /** La bobine 3D n'est plus : disparue sous les étincelles, ou tombée du plateau (`fell` : où, dans la fenêtre). */
  'apex-spool-gone': { id: string; fell: { x: number; y: number } | null };
  /** Ouvre la liste de tous les filaments du projet (AmsWithDialogs). */
  'apex-ams-library': void;
  /** Outil Couper : le panneau demande le modèle visé (réponse : `apex-cut-target`). */
  'apex-cut-target-request': void;
  /** Outil Couper : modèle visé (null : aucun), sa base et son sommet en mm au-dessus du plateau. */
  'apex-cut-target': { name: string | null; bottom: number; top: number };
  /** Outil Couper : nouvelle position du plan (aperçu dans la scène). */
  'apex-cut-plane': CutPlaneParams;
  /** Outil Couper : plan déplacé ou incliné au gizmo de la scène (le panneau reprend ces réglages). */
  'apex-cut-plane-dragged': CutPlaneParams;
  /** Outil Couper : coupe le modèle visé ; chaque partie est gardée ou non, et mise en place. */
  'apex-cut-perform': {
    plane: CutPlaneParams;
    upper: { keep: boolean; placement: PartPlacement };
    lower: { keep: boolean; placement: PartPlacement };
  };
  /** `plateOnly` : les modèles du plateau actif seulement. */
  'apex-select-all-models': { plateOnly?: boolean } | void;
  'apex-delete-all-models': { plateOnly?: boolean } | void;
  /** Retire le plateau actif et ses modèles (après confirmation). */
  'apex-remove-plate': void;
  /** Géométrie de tous les modèles, en coordonnées de la scène (réponse immédiate, rien si la vue 3D est absente). */
  'apex-read-models': { reply: (models: { name: string; parts: PlatePart[] }[]) => void };
  /** Ouvre le menu contextuel (`src/shell/contextMenu`). */
  'apex-context-menu': ContextMenuRequest;
  /** Le menu ouvert a reçu un clic droit ailleurs : la vue 3D regarde ce qui s'y trouve et le rouvre. */
  'apex-context-menu-at': { x: number; y: number };
  /** Noms déjà pris par les modèles de la scène (réponse immédiate). */
  'apex-model-names': { reply: (names: string[]) => void };
  /** Centre, pose, aligne, distribue ou retourne la sélection. */
  'apex-place-models': PlacementCommand;
  /** Sépare en objets distincts les pièces sans contact des modèles sélectionnés. */
  'apex-split-models': void;
  /** Cherche la meilleure pose des modèles sélectionnés, ou de tous ceux du plateau actif. */
  'apex-orient-models': { plate?: boolean };
  /** « Poser sur une face » : les faces d’appui sont surlignées, un clic pose le modèle sur l’une d’elles ; Échap y renonce. */
  'apex-lay-face-mode': { active: boolean };
  /** Ajoute `count` copies de chaque modèle sélectionné. */
  'apex-clone-models': { count: number };
  /** Copie le plateau actif et ses modèles sur un nouveau plateau. */
  'apex-duplicate-plate': void;
  /** Un modèle non imprimable reste sur le plateau mais n'est pas tranché. */
  'apex-set-printable': { name: string; printable: boolean };
  /** Modèles non imprimables, à chaque changement de la liste. */
  'apex-unprintable-models': { names: string[] };
  /** Cadre le plateau actif, ou la sélection (à défaut, tous les modèles), sans changer l'angle de vue. */
  'apex-frame-view': { target: 'plate' | 'selection' };
  /** Opération booléenne sur la sélection ; `base` : nom du modèle dont les autres sont retirés (soustraction), et qui garde son nom. */
  'apex-boolean-perform': { op: BooleanOp; base: string };
  /** Simplifie les modèles sélectionnés ; `keep` : part des triangles gardée, de 0 à 1. */
  'apex-simplify-perform': { keep: number };
  'apex-simplify-target-request': void;
  /** Modèles à simplifier et leur nombre de triangles. */
  'apex-simplify-target': { count: number; triangles: number };
  /** Calcul d'un outil d'objet : en cours, fini (`error` nul) ou abandonné. */
  'apex-tool-status': { busy: boolean; error: string | null };
  /** Mesurer : nombre de points relevés, et la mesure dès le second. */
  'apex-measure-result': { points: number; measure: Measure | null };
  'apex-measure-clear': void;
  /** Assembler : pièce dont la face est choisie et qui va se déplacer ; `null` : aucune encore. */
  'apex-assemble-step': { moving: string | null };
  /** Dessin à poser en relief ou en creux, et ses réglages. */
  'apex-relief-settings': ReliefSettings;
  'apex-add-instance': void;
  'apex-remove-instance': void;
  /** Modèles qui ont au moins une autre instance. */
  'apex-instanced-models': { names: string[] };
  'apex-select-model': { name: string; additive?: boolean };
  'apex-mesh-selected': { name: string | null; names?: string[]; subMeshes?: SubMesh[]; dimensions?: Vec3 | undefined };
  'apex-mesh-deleted': { name?: string };
  'apex-model-hover': {
    visible: boolean;
    x: number;
    y: number;
    modelName: string;
    hasTexture: boolean;
    triangles?: number;
    tetrahedra?: number;
    gcode?: Record<string, unknown>;
  };
  'apex-model-positioned': Vec3;
  'apex-model-rotated': Vec3;
  'apex-set-model-unit': { name: string; unit: 'mm' | 'in' };
  'apex-transform-request': void;
  'apex-transform-state': { position: Vec3; rotation?: Vec3; [key: string]: unknown };
  'apex-transform-set': { kind: string; axis: string; value: number; keepProportions?: boolean };
  'apex-request-textures': void;
  'apex-textures-loaded': { textures: { id: string; name: string; type: string; res: string; color: string }[] };
  // --- Caméra et vue ---
  'apex-camera-updated': { alpha: number; beta: number };
  'apex-set-camera-view': { view: string };
  'apex-set-camera-custom': { alpha: number; beta: number };
  'apex-orbit-view-mode': { enabled: boolean };
  'apex-reset-camera': void;
  'apex-axis-changed': { mode: string };
  'apex-set-blur-level': { level: number };
  'apex-set-tooltip': Tooltip;
  'apex-reset-tooltip': void;
  // --- Outils ---
  'apex-tool-changed': { tool: string };
  'apex-selection-mode-changed': { mode: string };
  'apex-primitive-box-start': void;
  'apex-primitive-pyramid-start': void;
  'apex-sketch-tool': { entity: string | null; sketchId: string | null; planeRef?: SketchPlaneRef };
  'apex-sketch-plane-pick-start': void;
  'apex-sketch-plane-pick-cancel': void;
  'apex-sketch-plane-selected': SketchPlaneRef & Record<string, unknown>;
  'apex-sketch-entity-added': { entity: { id: string; kind: string; points: { x: number; y: number }[] } };
  'apex-sketch-finished': void;
  'apex-modeling-sketch-active': { active: boolean };
  'apex-feature-tree-updated': { models: unknown[] };
  'apex-extrude-commit': void;
  'apex-extrude-distance': { distance: number };
  'apex-extrude-set-distance': { distance: number };
  'apex-extrude-focus-distance': void;
  'apex-extrude-face': Record<string, unknown> | null;
  'apex-model-tree-resized': { overflow: number };
  // --- Tranchage ---
  'apex-request-slice-models': void;
  /** Une arborescence tout juste montée demande au viewport de ré-annoncer les modèles déjà sur le plateau. */
  'apex-request-mesh-list': void;
  'apex-slice-models': { names: string[]; triangles: number };
  'apex-slice-all-models': void;
  'apex-slicing-started': { names: string[] };
  'apex-export-plate-stl': { resolve: (stl: Uint8Array | null) => void };
  /** Plateau en 3MF (enregistrement du projet) : le viewport répond (une promesse) s'il est monté, sinon personne. */
  'apex-export-plate-3mf': {
    resolve: (threeMf: Promise<Uint8Array | null>, firstModelName?: string) => void;
  };
  'apex-open-sliced-gcode': { file: File };
  /** Maillage tétraédrique publié par le moteur (Element Ardor, après la tétraédralisation) : n x 4 sommets x (x, y, z),
   *  repère moteur. Le viewport l'anime à la place des modèles ; null = fin du tranchage, l'animation s'arrête. */
  'apex-slice-tet-preview': { coords: Float32Array; total: number; seconds: number | null; mesher: string | null } | null;
  /** Champ de chaleur publié par le moteur (Element Ardor, après l'étape « field ») : échantillon n x 7 et point de départ,
   *  repère moteur. Le viewport en tire l'arbre de diffusion, à la suite des tétraèdres ; fin : `apex-slice-tet-preview` null. */
  'apex-slice-field-preview': { samples: Float32Array; start: [number, number, number] };
  // --- Aperçu G-code ---
  'apex-gcode-loaded': { parsed: ParsedGCode; handled: boolean; onBuilt: () => void };
  'apex-gcode-time': { t: number };
  'apex-gcode-line-visibility': { visibility: Record<string, boolean> };
  'apex-gcode-color-by': { mode: string; scope?: unknown };
  'apex-gcode-render-precision': { mm: number | null };
  'apex-gcode-head-visibility': { nozzle: boolean; body: boolean };
  'apex-gcode-highlight-offplate': { show: boolean; blinking: boolean };
  'apex-gcode-pick-mode': { active: boolean };
  'apex-gcode-point-picked': { t: number };
}

type DetailArgs<K extends keyof ApexEventMap> = ApexEventMap[K] extends void ? [] : [detail: ApexEventMap[K]];

/** Diffuse un événement `apex-*` ; le nom et le `detail` sont vérifiés à la compilation. */
export function emitApex<K extends keyof ApexEventMap>(name: K, ...detail: DetailArgs<K>): void {
  window.dispatchEvent(detail.length ? new CustomEvent(name, { detail: detail[0] }) : new CustomEvent(name));
}

/** S'abonne à un événement `apex-*` ; renvoie la fonction de désabonnement. @public */
export function onApex<K extends keyof ApexEventMap>(name: K, handler: (detail: ApexEventMap[K]) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<ApexEventMap[K]>).detail);
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
}
