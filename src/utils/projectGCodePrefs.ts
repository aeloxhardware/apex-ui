/**
 * Enregistrement du G-code dans le fichier du projet (.3mf). Réglage global des Paramètres, activé par défaut ;
 * désactivé, le projet ne garde que les modèles. La relecture à l'ouverture, elle, a toujours lieu.
 */
const STORAGE_KEY = 'apex-project-save-gcode';

function readStored(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

let enabled = readStored();
const listeners = new Set<() => void>();

export const isProjectGCodeSaved = () => enabled;

export function setProjectGCodeSaved(next: boolean) {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // localStorage indisponible : le réglage vaut pour la session.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeProjectGCodeSaved(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
