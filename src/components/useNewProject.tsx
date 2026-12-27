import { useCallback, useState } from 'react';
import { saveThenStartNewProject, startNewProject } from '@/utils/newProject';
import { isProjectDirty } from '@/utils/projectSave';
import { NewProjectDialog } from './NewProjectDialog';

/** « Nouveau projet » : `request` vide le plateau, après avoir demandé quoi faire d'un projet modifié (`dialog`, à rendre). */
export function useNewProject() {
  const [asking, setAsking] = useState(false);
  const cancel = useCallback(() => setAsking(false), []);
  const discard = () => {
    setAsking(false);
    startNewProject();
  };
  const save = async () => {
    if (await saveThenStartNewProject()) setAsking(false);
  };
  const request = () => (isProjectDirty() ? setAsking(true) : startNewProject());
  const dialog = <NewProjectDialog open={asking} onSave={() => void save()} onDiscard={discard} onCancel={cancel} />;
  return { request, dialog };
}
