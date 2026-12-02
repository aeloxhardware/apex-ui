import { useEffect, useState } from 'react';
import { onApex } from '@/events/apexEvents';
import { getCurrentProjectPath } from '@/utils/projectSave';

/** Chemin du fichier du projet en cours, null pour un projet jamais enregistré (« Sans titre »). */
export function useProjectPath(): string | null {
  const [path, setPath] = useState<string | null>(getCurrentProjectPath);
  useEffect(() => onApex('apex-project-path', (detail) => setPath(detail.path)), []);
  return path;
}
