// Tranchage lancé depuis l'interface : exporte le plateau, appelle le moteur (sous-processus, cf.
// electron/engine-runner.cjs) et suit sa progression. La progression ne vient QUE des lignes du moteur
// (RULES §5.3) : jamais de minuterie, jamais de durée estimée. Les étapes affichées sont celles que le
// moteur publie (`main.py steps`), pas une liste écrite ici.
import { regionStore } from './regionStore';
import { APEX_CONTRACT_VERSION } from '@/utils/engineContract';
import { buildEngineOverrides } from '@/utils/engineSettings';
import { STEP_SUBSTEPS, stepLabel } from '@/utils/sliceStepLabels';
import { ENGINE_ALGORITHM, RUNNABLE_ALGORITHMS, getSlicingMode } from '@/utils/slicingMode';
import { aeolisInterLayerParams } from '@/utils/aeolisInterLayers';
import { aeolisNozzleParams } from '@/utils/aeolisNozzle';
import { surfaceDiagnosticMessage } from '@/utils/surfaceDiagnostic';
import { DEFAULT_PRINTER_PROFILE, engineLayerLimits, engineMachineProfile, enginePivotToTip } from '@/utils/machineProfile';

import { emitApex } from '@/events/apexEvents';
interface SliceStep {
  slug: string;
  label: string;
}

type SlicePhase = 'idle' | 'running' | 'done' | 'failed' | 'cancelled';

export interface SliceState {
  phase: SlicePhase;
  steps: SliceStep[];
  /** Étape en cours (index dans `steps`) et avancement réel de celle-ci, rapportés par le moteur. */
  stepIndex: number;
  fraction: number;
  /** Le moteur a annoncé au moins une étape : un échec est alors celui de l'étape `stepIndex`. */
  stepStarted: boolean;
  /** Interruption demandée par l'utilisateur, moteur pas encore arrêté. */
  cancelling: boolean;
  /** Avancement réel des sous-étapes déjà annoncées par le moteur : étape → sous-étape → fraction (0..1). */
  substeps: Record<string, Record<string, number>>;
  message: string | null;
  warnings: string[];
  gcodeFile: File | null;
}

const IDLE: SliceState = {
  phase: 'idle',
  steps: [],
  stepIndex: 0,
  fraction: 0,
  stepStarted: false,
  cancelling: false,
  substeps: {},
  message: null,
  warnings: [],
  gcodeFile: null,
};

const CANCELLED: Partial<SliceState> = { phase: 'cancelled', cancelling: false, message: 'Tranchage interrompu.' };

let state: SliceState = IDLE;
// Vaut aussi quand le moteur n'est pas encore lancé (étapes, export du plateau) ou a déjà rendu son résultat.
let cancelRequested = false;
const listeners = new Set<() => void>();

function set(next: Partial<SliceState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** Demande l'export STL du plateau au viewport (null si vide ou sans réponse sous 10 s). */
function exportPlateStl(): Promise<Uint8Array | null> {
  return new Promise<Uint8Array | null>((resolve) => {
    emitApex('apex-export-plate-stl', { resolve });
    setTimeout(() => resolve(null), 10000);
  });
}

/** Avancement rapporté par le moteur (jamais estimé ici). */
function applySubstep(event: Extract<ApexSliceEvent, { type: 'substep' }>) {
  const known = STEP_SUBSTEPS[event.slug]?.some((s) => s.slug === event.sub);
  if (!known) return;
  const current = state.substeps[event.slug] ?? {};
  const fraction = Math.min(1, Math.max(0, event.fraction));
  // Comme pour l'étape : une sous-barre ne recule jamais.
  set({ substeps: { ...state.substeps, [event.slug]: { ...current, [event.sub]: Math.max(current[event.sub] ?? 0, fraction) } } });
}

function applyProgress(event: ApexSliceEvent) {
  if (event.type === 'substep') {
    applySubstep(event);
    return;
  }
  // Maillage tétraédrique (Element Ardor) : le viewport l'anime jusqu'à la fin du tranchage.
  if (event.type === 'tet_mesh') {
    emitApex('apex-slice-tet-preview', { coords: event.coords, total: event.total, seconds: event.seconds, mesher: event.mesher });
    return;
  }
  if (event.type === 'field') {
    emitApex('apex-slice-field-preview', { samples: event.samples, start: event.start });
    return;
  }
  if (event.type !== 'step') return;
  const index = state.steps.findIndex((s) => s.slug === event.slug);
  if (index < 0) return;
  // Dans une même étape la barre ne recule jamais (R-017) ; une nouvelle étape repart de ce que dit le moteur.
  const fraction = Math.min(1, Math.max(0, event.fraction));
  set({ stepStarted: true, stepIndex: index, fraction: index === state.stepIndex ? Math.max(state.fraction, fraction) : fraction });
}

/** Requête du moteur selon l'algorithme choisi. */
function buildRequest(algorithm: string | null, stl: Uint8Array): ApexSliceRequest {
  if (algorithm === 'element-aeolis') {
    // Element Aeolis (R-024) : racine de paramètres propre (`AeolisSliceParams`), seulement le plancher et le plafond
    // d'épaisseur du profil, les deux réglages de buse et les inter-couches du panneau ; les réglages d'Element Ardor lui sont inconnus (le moteur refuserait la requête), et
    // `gcode_params` aussi (G-code cartésien, pas de pivot). Un seul modèle : le moteur le pose à z = 0.
    return {
      contract: APEX_CONTRACT_VERSION,
      stl,
      algorithm,
      params: { ...engineLayerLimits(DEFAULT_PRINTER_PROFILE), ...aeolisNozzleParams(), ...aeolisInterLayerParams() },
    };
  }
  const pivot = enginePivotToTip(DEFAULT_PRINTER_PROFILE);
  // Réglages du panneau de Préparation : seulement ce qui diffère du défaut du moteur (plus `allow_multi_mesh`, R-013).
  const overrides = buildEngineOverrides();
  return {
    contract: APEX_CONTRACT_VERSION,
    stl,
    params: { ...overrides.params, machine_profile: engineMachineProfile(DEFAULT_PRINTER_PROFILE) },
    gcode_params: { ...overrides.gcodeParams, ...(pivot === null ? {} : { pivot_to_tip: pivot }) },
  };
}

/** Refus du moteur (code 3) arrivé sans message. */
const FAILURE_FALLBACKS: Record<string, string> = {
  not_a_heightfield: "Ce modèle n'est pas une surface en hauteur : Element Aeolis ne peut pas le trancher.",
  surface_inconsistent: 'La surface du modèle est incohérente.',
};

function warningText(w: NonNullable<ApexSliceResult['warnings']>[number]): string {
  const plural = (w.count ?? 0) > 1 ? 's' : '';
  if (w.code === 'collisions_unresolved') return `${w.count} collision${plural} de la tête non résolue${plural}`;
  // Element Aeolis : la tête touche la matière déjà déposée (signalé, pas évité).
  if (w.code === 'head_collisions') return `${w.count} point${plural} de dépôt où la tête touche la matière déjà déposée`;
  // Element Ardor, contrat 30 : tracé impossible, la zone garde les marches de ses couches.
  if (w.code === 'skin_zones_untraced')
    return `${w.count} zone${plural} non lissée${plural} : tracé impossible, laissée${plural} aux couches`;
  return w.code;
}

/** Texte d'un refus ou d'un échec : composé ici pour une surface incohérente (R-016), sinon celui du moteur. */
function failureMessage({ status, message, diagnostic }: ApexSliceResult): string {
  const fallback = message ?? FAILURE_FALLBACKS[status] ?? `Échec du tranchage (${status}).`;
  return status === 'surface_inconsistent' ? (surfaceDiagnosticMessage(diagnostic) ?? fallback) : fallback;
}

/** Issue du moteur → état final. */
function applyResult(result: ApexSliceResult, gcodeText: string | null) {
  if (result.status === 'cancelled') {
    set(CANCELLED);
  } else if (result.status === 'ok' && gcodeText !== null) {
    const name = (result.gcode ?? 'plateau.gcode').split(/[/\\]/).pop() ?? 'plateau.gcode';
    set({
      phase: 'done',
      stepIndex: Math.max(0, state.steps.length - 1),
      fraction: 1,
      warnings: (result.warnings ?? []).map(warningText),
      gcodeFile: new File([gcodeText], name, { type: 'text/plain' }),
    });
  } else {
    set({ phase: 'failed', message: failureMessage(result) });
  }
}

/**
 * Algorithme du mode choisi dans « Réglages Apex » (R-026) ; null : Element Ardor, chemin par défaut du moteur (sans
 * option, comme avant). Un algorithme que `slice` ne sait pas lancer est refusé ici (état `failed`, rend undefined),
 * plutôt que d'afficher ses étapes puis de trancher avec Ardor (barre figée).
 */
function runnableAlgorithm(): string | null | undefined {
  const mode = getSlicingMode();
  const algorithm = ENGINE_ALGORITHM[mode] ?? null;
  if (algorithm && !RUNNABLE_ALGORITHMS.has(algorithm)) {
    set({
      phase: 'failed',
      message: `${mode} ne peut pas encore être lancé depuis l'interface : le moteur ne sait pas le lancer. Choisissez un autre mode dans « Réglages Apex ».`,
    });
    return undefined;
  }
  return algorithm;
}

type DesktopBridge = NonNullable<Window['apexDesktop']>;
type SliceBridge = DesktopBridge & Required<Pick<DesktopBridge, 'slice' | 'sliceSteps'>>;

function sliceBridge(): SliceBridge | null {
  const bridge = window.apexDesktop;
  return bridge?.slice && bridge.sliceSteps ? (bridge as SliceBridge) : null;
}

/** Étapes → export du plateau → moteur. S'arrête entre deux temps dès qu'une interruption est demandée. */
async function runOnEngine(bridge: SliceBridge, algorithm: string | null) {
  const { steps } = await bridge.sliceSteps(algorithm && algorithm !== 'element-ardor' ? algorithm : undefined);
  if (cancelRequested) return;
  set({ steps: steps.map((s) => ({ ...s, label: stepLabel(s.slug, s.label) })) });

  regionStore.load(null);
  const stl = await exportPlateStl();
  if (cancelRequested) return;
  if (!stl) {
    set({ phase: 'failed', message: 'Aucun modèle sur le plateau, ou son export a échoué.' });
    return;
  }
  const unsubscribe = bridge.onSliceProgress?.(applyProgress);
  try {
    const { result, gcodeText, regionsText } = await bridge.slice(buildRequest(algorithm, stl));
    if (cancelRequested) return; // résultat arrivé pendant l'arrêt : écarté
    applyResult(result, gcodeText);
    regionStore.load(regionsText ?? null);
  } finally {
    unsubscribe?.();
  }
}

export const sliceController = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getState: () => state,
  /** Remet à zéro (fenêtre fermée). */
  reset() {
    if (state.phase !== 'running') set({ ...IDLE });
  },
  /** Interrompt le tranchage en cours, quel que soit son temps ; l'état passe à `cancelled` une fois le moteur rendu. */
  async cancel() {
    if (state.phase !== 'running' || cancelRequested) return;
    cancelRequested = true;
    set({ cancelling: true });
    await window.apexDesktop?.cancelSlice?.();
  },

  /** Plateau → STL → moteur. Ne lève pas : l'issue est dans l'état (`done` / `failed` / `cancelled`). */
  async start() {
    if (state.phase === 'running') return;
    cancelRequested = false;
    set({ ...IDLE, phase: 'running' });
    const bridge = sliceBridge();
    if (!bridge) {
      set({ phase: 'failed', message: "Le tranchage demande l'application de bureau (moteur lancé en sous-processus)." });
      return;
    }
    try {
      const algorithm = runnableAlgorithm();
      if (algorithm === undefined) return;
      await runOnEngine(bridge, algorithm);
    } catch (err) {
      set({ phase: 'failed', message: err instanceof Error ? err.message : String(err) });
    } finally {
      if (cancelRequested) set(CANCELLED);
      emitApex('apex-slice-tet-preview', null); // fin de l'animation du maillage, modèles réaffichés
    }
  },
};

// Développement seulement (tests automatisés), comme `window.__apexEdit`.
if (import.meta.env.DEV) (window as unknown as { __apexSlice?: typeof sliceController }).__apexSlice = sliceController;
