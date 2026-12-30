import React from 'react';
import { useNewProject } from '@/components/useNewProject';
import { FolderOpen, Plus } from '@/lib/icons';
import { pickAndOpenProject } from '@/utils/openProjectFile';
import { HomeButton } from './HomeButton';

/** « Nouveau projet » (demande quoi faire d'un projet modifié avant de vider le plateau) et « Importer un projet ». */
export const StartButtons: React.FC<{ touch: boolean }> = ({ touch }) => {
  const { request, dialog } = useNewProject();
  return (
    <>
      <HomeButton
        above
        look="main"
        name="Nouveau projet"
        help="Ouvre l'espace Préparation sur un plateau vide, prêt à recevoir un modèle."
        icon={<Plus size={14} />}
        touch={touch}
        onClick={request}
      />
      <HomeButton
        above
        name="Importer un projet"
        help="Charge un projet au format 3MF : ses modèles sont posés sur le plateau et son G-code est relu en Prévisualisation."
        icon={<FolderOpen size={14} />}
        touch={touch}
        onClick={pickAndOpenProject}
      />
      {dialog}
    </>
  );
};
