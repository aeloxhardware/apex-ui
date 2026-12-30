// État des régions du dernier tranchage : partagé entre le panneau et le viewport. Noms gardés sur ce poste.
import { matchNames, modelKey, parseRegions, withName, type Region, type RegionSet, type SavedName } from './regions';

const STORAGE_KEY = 'apex-region-names';

export interface RegionState {
  set: RegionSet | null;
  names: Map<number, string>;
  shown: boolean;
  hovered: number | null;
}

let state: RegionState = { set: null, names: new Map(), shown: false, hovered: null };
const listeners = new Set<() => void>();

function update(patch: Partial<RegionState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function readAll(): Record<string, SavedName[]> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, SavedName[]>;
  } catch {
    return {};
  }
}

export const regionStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getState: () => state,
  /** Fichier du moteur ; `null` (nouveau tranchage, ou pas de régions) efface. */
  load(text: string | null) {
    const set = text ? parseRegions(text) : null;
    const names = set ? matchNames(set.regions, readAll()[modelKey(set)] ?? []) : new Map<number, string>();
    update({ set, names, shown: false, hovered: null });
  },
  setShown: (shown: boolean) => update({ shown, hovered: null }),
  setHovered: (hovered: number | null) => update({ hovered }),
  rename(region: Region, name: string) {
    const { set } = state;
    if (!set) return;
    const all = readAll();
    const key = modelKey(set);
    all[key] = withName(all[key] ?? [], region.anchor, name);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // stockage indisponible : le nom vaut pour cette séance
    }
    const names = new Map(state.names);
    if (name.trim()) names.set(region.id, name.trim());
    else names.delete(region.id);
    update({ names });
  },
};
