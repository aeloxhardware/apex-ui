import React, { useCallback, useState } from 'react';
import { Plus } from '@/lib/icons';
import { saveThenStartNewProject, startNewProject } from '@/utils/newProject';
import { isProjectDirty } from '@/utils/projectSave';
import { CustomTooltip } from './CustomTooltip';
import { NewProjectDialog } from './NewProjectDialog';

/** Bouton « Nouveau projet » de l'Accueil ; demande quoi faire d'un projet modifié avant de vider le plateau. */
export const NewProjectButton: React.FC<{ className?: string | undefined }> = ({ className }) => {
  const [asking, setAsking] = useState(false);
  const cancel = useCallback(() => setAsking(false), []);
  const discard = () => {
    setAsking(false);
    startNewProject();
  };
  const save = async () => {
    if (await saveThenStartNewProject()) setAsking(false);
  };

  return (
    <>
      <CustomTooltip
        inline
        content="Nouveau projet"
        description="Ouvre l'espace Préparation sur un plateau vide, prêt à recevoir un modèle."
      >
        <button type="button" className={className} onClick={() => (isProjectDirty() ? setAsking(true) : startNewProject())}>
          <Plus size={16} /> Nouveau projet
        </button>
      </CustomTooltip>
      <NewProjectDialog open={asking} onSave={() => void save()} onDiscard={discard} onCancel={cancel} />
    </>
  );
};
