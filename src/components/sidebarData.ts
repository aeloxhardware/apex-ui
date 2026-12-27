import type { UiSoundName } from '@/utils/uiSound';

// Tables statiques du ruban (Sidebar.tsx).

export const SPACE_LABELS: Record<'box' | 'settings' | 'developer' | 'layers' | 'params' | 'home', string> = {
  home: 'Accueil',
  box: 'Préparation',
  settings: 'Modélisation',
  developer: 'Dev',
  layers: 'Prévisualisation',
  params: 'Paramètres',
};

// Son propre à l'espace d'arrivée. Pas de son pour la console Dev ni pour les Paramètres.
export const SPACE_SOUNDS: Record<'box' | 'settings' | 'developer' | 'layers' | 'params' | 'home', UiSoundName | null> = {
  home: null,
  box: 'spacePreparation',
  settings: 'spaceModeling',
  developer: null,
  layers: 'spacePreview',
  params: null,
};

export const TOOL_LABELS: Record<'select' | 'move' | 'rotate' | 'scale' | 'texture' | 'cut' | 'layers', string> = {
  select: 'Sélection',
  move: 'Déplacement',
  rotate: 'Rotation',
  scale: 'Échelle',
  texture: 'Texture',
  cut: 'Couper',
  layers: 'Prévisualisation',
};
