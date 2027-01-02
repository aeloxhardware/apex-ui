import type React from 'react';
import { useEffect } from 'react';
import { MODEL_FILE_EXT, importModelsOneByOne, pickAndImportModels } from '@/utils/importModels';
import { GCODE_FILE_EXT } from '@/hooks/use-gcode-preview';
import { getStartPage } from '@/utils/startPagePrefs';

import { emitApex, onApex } from '@/events/apexEvents';
import type { ObjectTool } from '@/utils/objectTools';

export type SidebarTool = 'select' | 'move' | 'rotate' | 'scale' | 'texture' | 'cut' | 'layers' | ObjectTool;
export type TabName = 'box' | 'settings' | 'developer' | 'params' | 'home';

const SHORTCUT_TOOLS = { m: 'move', r: 'rotate', s: 'scale', t: 'texture', c: 'cut' } as const;

/** Touche seule (sans Ctrl / Alt / Cmd), hors d'un champ de saisie. */
function isBareToolKey(e: KeyboardEvent): boolean {
  const target = e.target as HTMLElement | null;
  if (target && (['INPUT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable)) return false;
  return !(e.ctrlKey || e.metaKey || e.altKey);
}

/** Raccourcis M / R / S / T / C (bascule de l'outil) et Échap (retour à la sélection). Pas avec Ctrl / Alt : Ctrl+C copie, Ctrl+S enregistre. */
export function useToolShortcuts(
  activeTool: SidebarTool,
  isPreviewActive: boolean,
  applyTool: (tool: SidebarTool, announce: boolean) => void,
  announceSelect: () => void,
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isBareToolKey(e)) return;
      const key = e.key.toLowerCase();
      // Prévisualisation : M / R / S / T / C (outils de Préparation) ne doivent rien faire.
      if (isPreviewActive && key in SHORTCUT_TOOLS) return;
      if (key in SHORTCUT_TOOLS) {
        const tool = SHORTCUT_TOOLS[key as keyof typeof SHORTCUT_TOOLS];
        applyTool(activeTool === tool ? 'select' : tool, true);
      } else if (key === 'escape') {
        if (activeTool !== 'select') announceSelect();
        applyTool('select', false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dépendances volontairement limitées : effet à déclenchement ciblé
  }, [activeTool, isPreviewActive]);
}

/**
 * Le viewport ramène lui-même l'outil à la sélection quand il n'a plus d'objet (modèle supprimé, coupe faite) : la barre
 * suit, sinon le bouton resterait allumé et le panneau de l'outil ouvert. Prévisualisation (« layers ») n'est pas touchée.
 */
export function useViewportToolReset(setActiveTool: React.Dispatch<React.SetStateAction<SidebarTool>>) {
  useEffect(
    () =>
      onApex('apex-tool-changed', ({ tool }) => {
        if (tool === 'select') setActiveTool((current) => (current === 'layers' ? current : 'select'));
      }),
    [setActiveTool],
  );
}

interface StartEvents {
  activeTab: TabName | '3d-view';
  isPreviewActive: boolean;
  isModeling: boolean;
  handleTopTabClick: (tab: TabName) => void;
  enterPreview: (file?: File) => void;
}

/**
 * Page de démarrage : l'application s'ouvre sur l'Accueil (sans 3D, c'est lui que le splash attend), puis, l'Accueil
 * prêt, rejoint l'espace choisi une seule fois, par le même geste que le clic sur son onglet (rideau compris).
 * Modélisation n'existe qu'avec la valeur « dev ».
 */
function useStartPage({ handleTopTabClick, enterPreview }: StartEvents) {
  useEffect(() => {
    const page = getStartPage();
    if (page === 'home') return;
    let timer: number | undefined;
    const go = () => {
      timer = window.setTimeout(() => {
        if (page === 'prepare') handleTopTabClick('box');
        else if (page === 'preview') enterPreview();
        else if (page === 'modeling') handleTopTabClick('settings');
      }, 1200);
    };
    window.addEventListener('apex-home-ready', go, { once: true });
    return () => {
      window.removeEventListener('apex-home-ready', go);
      if (timer !== undefined) window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois, au montage
  }, []);
}

/** Dépôt d'un fichier n'importe où dans la fenêtre : modèles 3D sur le plateau, G-code vers la Prévisualisation. */
function useFileDropRouting({ activeTab, isPreviewActive, isModeling, enterPreview }: StartEvents) {
  useEffect(() => {
    if (isPreviewActive || isModeling) return;
    const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      const files = Array.from(e.dataTransfer?.files ?? []);
      const file = files[0];
      if (!file) return;
      // Préparation seulement (le viewport est démonté sur Accueil / Paramètres) : modèles 3D déposés
      // sur le plateau, comme avec le bouton d'import (mêmes formats que son sélecteur).
      if (activeTab === '3d-view') {
        const models = files.filter((f) => MODEL_FILE_EXT.test(f.name));
        if (models.length > 0) {
          e.preventDefault();
          void importModelsOneByOne(models);
          return;
        }
      }
      if (!GCODE_FILE_EXT.test(file.name)) return;
      e.preventDefault();
      enterPreview(file);
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDrop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dépendances volontairement limitées : effet à déclenchement ciblé
  }, [isPreviewActive, isModeling, activeTab]);
}

/** Ouvre l'espace demandé par l'Assistant et rend la phrase à dire. */
function openSpace(o: StartEvents, space: string): string {
  if (space === 'preview') {
    if (!o.isPreviewActive) o.enterPreview();
    return 'J’ouvre la Prévisualisation.';
  }
  if (space === 'modeling') {
    o.handleTopTabClick('settings');
    return 'J’ouvre la Modélisation.';
  }
  o.handleTopTabClick(space === 'settings' ? 'params' : 'box');
  return space === 'settings' ? 'J’ouvre les Paramètres.' : 'J’ouvre la Préparation.';
}

/** Événements qui déclenchent une bascule : page de démarrage, G-code produit par le moteur, fichier déposé. */
export function useSpaceEntryEvents(o: StartEvents) {
  useStartPage(o);
  // G-code produit par le moteur : ouvert dans l'espace Prévisualisation (comme un fichier déposé).
  useEffect(() => {
    const onOpen = (e: Event) => {
      const file = (e as CustomEvent<{ file: File }>).detail?.file;
      if (!file) return;
      if (o.isPreviewActive) emitApex('apex-entering-preview-with-file', { file });
      else if (!o.isModeling) o.enterPreview(file);
    };
    window.addEventListener('apex-open-sliced-gcode', onOpen);
    return () => window.removeEventListener('apex-open-sliced-gcode', onOpen);
  });
  // Accueil : « Nouveau projet » et l'import d'un projet ouvrent Préparation par le même chemin que son onglet.
  useEffect(() => onApex('apex-go-prepare', () => o.handleTopTabClick('box')));
  // L'Assistant change d'espace comme un clic sur l'onglet.
  useEffect(() =>
    onApex('apex-assistant-space', ({ space, reply }) => reply(openSpace(o, space))),
  );
  useEffect(() => onApex('apex-pick-models', pickAndImportModels), []);
  useFileDropRouting(o);
}
