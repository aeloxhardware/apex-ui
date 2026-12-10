import { useEffect, useState, useSyncExternalStore } from 'react';
import { onApex } from '@/events/apexEvents';
import { getCurrentProjectPath, isProjectDirty } from '@/utils/projectSave';

/** Chemin du fichier du projet en cours, null pour un projet jamais enregistré (« Sans titre »). */
export function useProjectPath(): string | null {
  const [path, setPath] = useState<string | null>(getCurrentProjectPath);
  useEffect(() => onApex('apex-project-path', (detail) => setPath(detail.path)), []);
  return path;
}

const subscribeDirty = (onChange: () => void) => onApex('apex-project-dirty', onChange);

/** Vrai tant que le projet a des modifications non enregistrées. */
export function useProjectDirty(): boolean {
  return useSyncExternalStore(subscribeDirty, isProjectDirty);
}
