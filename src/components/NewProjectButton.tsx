import React from 'react';
import { Plus } from '@/lib/icons';
import { CustomTooltip } from './CustomTooltip';
import { useNewProject } from './useNewProject';

/** Bouton « Nouveau projet » de l'Accueil ; demande quoi faire d'un projet modifié avant de vider le plateau. */
export const NewProjectButton: React.FC<{ className?: string | undefined }> = ({ className }) => {
  const { request, dialog } = useNewProject();

  return (
    <>
      <CustomTooltip
        inline
        content="Nouveau projet"
        description="Ouvre l'espace Préparation sur un plateau vide, prêt à recevoir un modèle."
      >
        <button type="button" className={className} onClick={request}>
          <Plus size={16} /> Nouveau projet
        </button>
      </CustomTooltip>
      {dialog}
    </>
  );
};
