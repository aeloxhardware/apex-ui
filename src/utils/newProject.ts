/** « Nouveau projet » : repart d'un plateau vide. L'appelant a déjà réglé le sort des modifications non enregistrées. */
import { emitApex } from '@/events/apexEvents';
import { resetProjectInfo } from '@/utils/projectInfo';
import { isProjectDirty, markProjectClean, saveProjectInteractive, setCurrentProjectPath } from '@/utils/projectSave';

export function startNewProject() {
  emitApex('apex-new-project'); // modèles (viewport) et G-code (Prévisualisation)
  setCurrentProjectPath(null);
  resetProjectInfo();
  markProjectClean();
  emitApex('apex-go-prepare');
}

/** Enregistre puis repart à vide. Faux si l'enregistrement n'a pas abouti (annulé ou en échec) : rien n'est effacé. */
export async function saveThenStartNewProject(): Promise<boolean> {
  await saveProjectInteractive();
  if (isProjectDirty()) return false;
  startNewProject();
  return true;
}
