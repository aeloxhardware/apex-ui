import { useState } from 'react';
import { updateAmsEntries, useAmsEntries } from '@/components/ams/amsStore';
import { setPreviewTab, usePreviewTab } from '@/components/PreviewUpperTabs';
import type { useAxisMode } from '@/components/useAxisMode';
import { useHasPlateModels } from '@/components/useHasPlateModels';
import { useNewProject } from '@/components/useNewProject';
import { usePanPerspective } from '@/components/usePanPerspective';
import { useSaveShortcuts } from '@/components/useSaveShortcuts';
import type { useViewCube } from '@/components/useViewCube';
import { useUiSoundMuted } from '@/hooks/use-ui-sounds';
import { useModelEdges } from '@/utils/modelEdgePrefs';
import { isProjectDirty } from '@/utils/projectSave';
import { exportReason } from '../exportReason';
import type { ShellProps } from '../shellTypes';
import type { Level } from './catalogue';
import type { CommandContext, CommandDialog, FidelePage, PanelLayout } from './commands';
import { useModelState } from './useModelState';

const LEVEL_KEY = 'apex-settings-level';
const AXES_LEVEL_KEY = 'apex-multi-axis-level';
const LEVELS: readonly Level[] = ['simple', 'advanced', 'expert'];

function readLevel(key: string): Level {
  const stored = localStorage.getItem(key);
  return LEVELS.find((level) => level === stored) ?? 'simple';
}

/** Niveau mémorisé sur ce poste. */
function useStoredLevel(key: string) {
  const [level, setLevelState] = useState<Level>(() => readLevel(key));
  const setLevel = (next: Level) => {
    localStorage.setItem(key, next);
    setLevelState(next);
  };
  return [level, setLevel] as const;
}

/** Portée et niveaux des réglages affichés à gauche ; la catégorie Multi-axes a son propre niveau. */
function useSettingsView() {
  const [scope, setScope] = useState<'global' | 'object'>('global');
  const [level, setLevel] = useStoredLevel(LEVEL_KEY);
  const [axesLevel, setAxesLevel] = useStoredLevel(AXES_LEVEL_KEY);
  return { scope, setScope, level, setLevel, axesLevel, setAxesLevel };
}

interface Parts {
  shell: ShellProps;
  cube: ReturnType<typeof useViewCube>;
  axis: ReturnType<typeof useAxisMode>;
  page: FidelePage | null;
  setPage: (page: FidelePage | null) => void;
  openPrinters: () => void;
  layout: PanelLayout;
}

/** Rassemble l'état dont dépendent les commandes du thème. `refresh` : à appeler quand un menu s'ouvre. */
export function useCommandContext(parts: Parts) {
  const { shell } = parts;
  const { preview, onSaveProject } = shell;
  // « Enregistrer » n'a de sens que si le projet a changé : lu à l'ouverture d'un menu.
  const [canSave, setCanSave] = useState(false);
  const [muted, toggleMuted] = useUiSoundMuted();
  const [open, show] = useState<CommandDialog | null>(null);
  const newProject = useNewProject();
  const filaments = useAmsEntries();
  useSaveShortcuts(onSaveProject);
  const context: CommandContext = {
    ...parts,
    preview,
    exportBlocked: preview.canExport ? null : exportReason(preview),
    canSave,
    hasModels: useHasPlateModels(),
    newProject: newProject.request,
    sound: { muted, toggle: toggleMuted },
    pan: usePanPerspective(),
    settings: useSettingsView(),
    previewTab: { current: usePreviewTab(), set: setPreviewTab },
    removeLastFilament: filaments.length > 1 ? () => updateAmsEntries((list) => list.slice(0, -1)) : null,
    dialogs: { open, show },
    models: useModelState(),
    modelEdges: useModelEdges(),
  };
  return { context, dialog: newProject.dialog, refresh: () => setCanSave(isProjectDirty()) };
}
