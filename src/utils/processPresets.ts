import { useEffect, useState } from 'react';
import {
  appDefaultOf,
  ENGINE_SETTINGS,
  getEngineSettingValue,
  isEngineSettingModified,
  resetEngineSettings,
  setEngineSettingValue,
  type EngineSettingValue,
} from './engineSettings';

/**
 * Préréglages de traitement : un nom et les réglages du moteur qui diffèrent des valeurs de l'application.
 * RÈGLE : le préréglage d'usine n'est ni écrasé ni supprimé ; enregistrer depuis lui crée un préréglage personnel.
 * Un préréglage personnel n'est remplacé que si c'est celui qui est choisi.
 */
export interface ProcessPreset {
  name: string;
  values: Record<string, EngineSettingValue>;
}

export const FACTORY_PRESET: ProcessPreset = { name: '0,20 mm standard', values: {} };

const STORAGE_KEY = 'apex.processPresets';
const SELECTED_KEY = 'apex.processPreset';

const isPreset = (p: unknown): p is ProcessPreset => {
  const { name, values } = (p ?? {}) as Partial<ProcessPreset>;
  return typeof name === 'string' && name !== '' && name !== FACTORY_PRESET.name && typeof values === 'object' && values !== null;
};

function readStored(): ProcessPreset[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isPreset) : [];
  } catch {
    return [];
  }
}

function readSelected(): string {
  try {
    return localStorage.getItem(SELECTED_KEY) ?? FACTORY_PRESET.name;
  } catch {
    return FACTORY_PRESET.name;
  }
}

let userPresets = readStored();
let selectedName = readSelected();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userPresets));
    localStorage.setItem(SELECTED_KEY, selectedName);
  } catch {
    /* stockage indisponible : préréglages de session seulement */
  }
  listeners.forEach((l) => l());
}

export const listProcessPresets = (): ProcessPreset[] => [FACTORY_PRESET, ...userPresets];

/** Préréglage choisi ; celui d'usine si le nom mémorisé n'existe plus. */
export const selectedProcessPreset = (): ProcessPreset => userPresets.find((p) => p.name === selectedName) ?? FACTORY_PRESET;

/** Les réglages courants diffèrent-ils du préréglage choisi ? */
export function isProcessPresetModified(): boolean {
  const { values } = selectedProcessPreset();
  return ENGINE_SETTINGS.some((s) => getEngineSettingValue(s) !== (s.path in values ? values[s.path] : appDefaultOf(s)));
}

function applyValues(values: ProcessPreset['values']) {
  resetEngineSettings();
  for (const setting of ENGINE_SETTINGS) {
    if (setting.path in values) setEngineSettingValue(setting, values[setting.path]);
  }
}

/** Choisit un préréglage et applique ses valeurs ; aussi « rétablir » quand c'est déjà le préréglage choisi. */
export function selectProcessPreset(name: string) {
  const preset = listProcessPresets().find((p) => p.name === name);
  if (!preset) return;
  selectedName = preset.name;
  applyValues(preset.values);
  persist();
}

/** Pourquoi ce nom ne peut pas servir à enregistrer, ou `null`. */
export function processPresetNameError(raw: string): string | null {
  const name = raw.trim();
  if (!name) return 'Donnez un nom au préréglage.';
  if (name === FACTORY_PRESET.name) return "Ce nom est celui du préréglage d'usine, qui ne se remplace pas.";
  if (name !== selectedName && userPresets.some((p) => p.name === name)) return 'Un autre préréglage porte déjà ce nom.';
  return null;
}

/** Enregistre les réglages courants sous ce nom et le choisit ; `false` si le nom est refusé. */
export function saveProcessPreset(raw: string): boolean {
  if (processPresetNameError(raw)) return false;
  const name = raw.trim();
  const changed = ENGINE_SETTINGS.filter(isEngineSettingModified);
  const preset = { name, values: Object.fromEntries(changed.map((s) => [s.path, getEngineSettingValue(s)])) };
  const known = userPresets.some((p) => p.name === name);
  userPresets = known ? userPresets.map((p) => (p.name === name ? preset : p)) : [...userPresets, preset];
  selectedName = name;
  persist();
  return true;
}

/** Supprime un préréglage personnel. Les réglages courants restent ; le choix revient au préréglage d'usine. */
export function deleteProcessPreset(name: string) {
  if (!userPresets.some((p) => p.name === name)) return;
  userPresets = userPresets.filter((p) => p.name !== name);
  if (selectedName === name) selectedName = FACTORY_PRESET.name;
  persist();
}

/** Re-rendu à chaque changement de la liste ou du choix (les réglages se suivent par `useEngineSettings`). */
export function useProcessPresets() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
}
