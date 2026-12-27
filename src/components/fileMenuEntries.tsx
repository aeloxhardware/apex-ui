import React from 'react';
import { FolderOpen, Save } from '@/lib/icons';

export interface FileMenuActions {
  onOpenProject?: (() => void) | undefined;
  onSaveProject?: (() => void) | undefined;
}

/** Entrée d'un menu déroulant. */
export interface MenuEntry {
  label: string;
  /** Texte du bandeau du bas. */
  desc: string;
  icon?: React.ReactNode;
  shortcut?: string;
  /** Sous-menu (flèche) : pas encore branché. */
  arrow?: boolean;
  run?: (() => void) | undefined;
  disabled?: boolean;
  /** Séparateur avant l'entrée. */
  separated?: boolean;
}

const SOON = 'Arrive bientôt.';

/** Entrées du menu Fichier : celles sans action restent inertes (grisées) tant qu'elles ne sont pas branchées. */
export function fileMenuEntries({ onOpenProject, onSaveProject }: FileMenuActions, canSave: boolean): MenuEntry[] {
  return [
    { label: 'Nouveau projet', desc: SOON, disabled: true },
    { label: 'Ouvrir un projet…', desc: 'Charge un projet enregistré précédemment.', icon: <FolderOpen size={14} />, run: onOpenProject },
    { label: 'Fichiers récents', desc: SOON, arrow: true, disabled: true },
    {
      label: 'Enregistrer le projet',
      desc: 'Enregistre le projet en 3MF dans le répertoire dédié.',
      icon: <Save size={14} />,
      shortcut: 'Ctrl+S',
      run: onSaveProject,
      disabled: !canSave,
      separated: true,
    },
    {
      label: 'Enregistrer le projet sous…',
      desc: 'Enregistre une nouvelle copie du projet en 3MF dans le répertoire dédié.',
      icon: <Save size={14} />,
      shortcut: 'Ctrl+Maj+S',
      run: onSaveProject,
    },
    { label: 'Importer', desc: SOON, arrow: true, disabled: true, separated: true },
    { label: 'Exporter', desc: SOON, arrow: true, disabled: true },
    {
      label: 'Quitter',
      desc: 'Ferme Apex (le projet modifié est enregistré avant la fermeture).',
      run: () => window.close(),
      separated: true,
    },
  ];
}
