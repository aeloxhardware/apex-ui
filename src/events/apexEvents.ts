import type { AssistantReply, SliceHudWarning, SliceStep } from '@/utils/assistantSlice';
import type { ParsedGCode } from '@/components/gcodeTypes';
import type { CutPlaneParams, PartPlacement } from '@/utils/cutPlane';
import type { FixKind, ModelReport } from '@/utils/explorer/modelReport';
import type { FlyingSpool, ScreenBox } from '@/utils/spoolToss';

/**
 * Bus d'événements d'Apex : le SEUL endroit où existent les noms `apex-*` et le type de leur `detail`.
 * L'interface n'a ni store ni contexte partagé entre le viewport et les panneaux (cf. docs/ARCHITECTURE.md) : ils se
 * parlent par ces événements. `emitApex` / `onApex` les rendent vérifiés à la compilation (nom inconnu, mauvais
 * `detail`). Ajouter un événement = l'ajouter ici ; `check-quality` refuse tout `new CustomEvent('apex-…')` ou
 * `addEventListener('apex-…')` en dehors de ce fichier (dette existante : scripts/quality-baseline.json).
 */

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
  /** `trace` : à chaque image, le contour éclairé du modèle, à l'écran, d'un bord à l'autre. */
  'apex-explorer-scan': {
    id: number;
    seconds: number;
    trace: (rim: readonly { x: number; y: number }[]) => void;
    done: (report: ModelReport | null) => void;
  };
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
  'apex-spool-threat': { toss: FlyingSpool; shoot: (at: number) => void };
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
