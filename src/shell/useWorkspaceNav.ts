import { useRef, useState } from 'react';
import { useSpaceEntryEvents, useToolShortcuts, useViewportToolReset, type SidebarTool, type TabName } from '@/components/sidebarHooks';
import { makeEnterPreview, makePlaySpaceTransition, makeTopTabClick } from '@/components/sidebarTransitions';
import { useTabKeySwitch } from '@/components/useTabKeySwitch';
import { emitApex } from '@/events/apexEvents';
import type { ActiveTab, SpaceChangeListener, WorkspaceNav, WorkspaceTab, WorkspaceTools } from './shellTypes';

/** Outil actif de Préparation et menu d'auto-disposition, outil exclusif lui aussi (un seul à la fois). */
function useWorkspaceTools() {
  const [activeTool, setActiveToolState] = useState<SidebarTool>('select');
  const [arrangeOpen, setArrangeOpenState] = useState(false);
  const setActiveTool = (tool: SidebarTool) => {
    setActiveToolState(tool);
    setArrangeOpenState(false);
  };
  const setArrangeOpen = (open: boolean) => {
    setArrangeOpenState(open);
    if (!open || activeTool === 'select') return;
    setActiveToolState('select');
    emitApex('apex-tool-changed', { tool: 'select' });
  };
  const toggle: WorkspaceTools['toggle'] = (tool) => {
    const next = activeTool === tool ? 'select' : tool;
    setActiveTool(next);
    emitApex('apex-tool-changed', { tool: next });
  };
  const tools: WorkspaceTools = { activeTool, toggle, arrangeOpen, setArrangeOpen };
  return { tools, setActiveTool, setActiveToolState };
}

function currentTab(activeTab: ActiveTab, isPreviewActive: boolean): WorkspaceTab {
  if (isPreviewActive) return 'layers';
  return activeTab === '3d-view' ? 'box' : activeTab;
}

/**
 * Navigation entre les espaces et outils de Préparation, communs à tous les thèmes : clic d'onglet, rideau, touche Tab,
 * raccourcis d'outils, page de démarrage, fichiers déposés.
 */
export function useWorkspaceNav(activeTab: ActiveTab, onTabChange: (tab: TabName, toPreview?: boolean) => void): WorkspaceNav {
  const { tools, setActiveTool, setActiveToolState } = useWorkspaceTools();
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const spaceChangeRef = useRef<SpaceChangeListener | null>(null);
  /** L'onglet « Modélisation » porte la valeur 'settings'. */
  const isModeling = activeTab === 'settings';

  const changeTab = (tab: TabName, toPreview = false) => {
    spaceChangeRef.current?.(tab, toPreview);
    onTabChange(tab, toPreview);
  };
  const ctx = { isModeling, onTabChange: changeTab, setActiveTool, setIsPreviewActive };
  const playSpaceTransition = makePlaySpaceTransition();
  const handleTopTabClick = makeTopTabClick(ctx, playSpaceTransition);
  const enterPreview = makeEnterPreview(ctx, playSpaceTransition);

  const togglePreview = () => {
    if (tools.activeTool !== 'layers') {
      enterPreview();
      return;
    }
    playSpaceTransition('box', () => {
      setActiveTool('select');
      setIsPreviewActive(false);
      emitApex('apex-tool-changed', { tool: 'select' });
      emitApex('apex-preview-toggled', { active: false });
    });
  };
  const goTo = (tab: WorkspaceTab) => (tab === 'layers' ? togglePreview() : handleTopTabClick(tab));

  useSpaceEntryEvents({ activeTab, isPreviewActive, isModeling, handleTopTabClick, enterPreview });
  useTabKeySwitch(activeTab, isPreviewActive, goTo);
  useViewportToolReset(setActiveToolState);
  useToolShortcuts(
    tools.activeTool,
    isPreviewActive,
    (tool) => {
      setActiveTool(tool);
      emitApex('apex-tool-changed', { tool });
    },
    () => undefined,
  );

  return { activeTab, isPreviewActive, current: currentTab(activeTab, isPreviewActive), goTo, tools, spaceChangeRef };
}
