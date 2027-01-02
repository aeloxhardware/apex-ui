import React, { useRef } from 'react';
import { pickAndImportModels } from '@/utils/importModels';
import type { WorkspaceNav, WorkspaceTools } from '@/shell/shellTypes';
import styles from './Sidebar.module.scss';
import { usePreviewTab } from './PreviewUpperTabs';
import { TopTabs, SlicerGroups, PreviewGroup } from './SidebarParts';
import { RibbonFileGroups, type RibbonFileProps } from './RibbonFileGroups';
import { RibbonGroup } from './RibbonParts';
import { ToolBoxes } from './ToolBoxes';

interface SidebarProps {
  nav: WorkspaceNav;
  /** Groupes Projet / Interface / Imprimante du ruban. */
  file: RibbonFileProps;
}

type RibbonSpace = 'prep' | 'preview' | 'modeling' | 'other';

/** Espace dont le ruban montre les outils (Accueil et Paramètres : aucun). */
function ribbonSpace(activeTab: WorkspaceNav['activeTab'], isPreviewActive: boolean): RibbonSpace {
  if (activeTab === 'settings') return 'modeling';
  if (activeTab !== '3d-view') return 'other';
  return isPreviewActive ? 'preview' : 'prep';
}

/** Groupes d'outils du ruban : ceux de tous les espaces, puis ceux de l'espace courant. */
const RibbonSpaceGroups: React.FC<{
  file: RibbonFileProps;
  space: RibbonSpace;
  tools: WorkspaceTools;
  previewTab: string;
}> = ({ file, space, tools, previewTab }) => (
  <div className={styles.groups}>
    <RibbonFileGroups {...file} />
    {space === 'prep' && (
      <SlicerGroups
        activeTool={tools.arrangeOpen ? null : tools.activeTool}
        onToolClick={tools.toggle}
        onUploadClick={pickAndImportModels}
        arrangeOpen={tools.arrangeOpen}
        onArrangeOpenChange={tools.setArrangeOpen}
      />
    )}
    {space === 'preview' && <PreviewGroup previewTab={previewTab} />}
    {/* Modélisation : les boutons CAD (logique de features) restent dans ModelingSidebar, qui les apporte ici par
        portail. L'emplacement reste monté (ModelingSidebar le cherche à son montage), caché hors de cet espace. */}
    <RibbonGroup label="Modélisation" hidden={space !== 'modeling'}>
      <div id="apex-modeling-toolbar-slot" className={styles.modelingSlot} />
    </RibbonGroup>
  </div>
);

/**
 * Ruban : la barre unique du haut. Rangée d'onglets des espaces (Accueil, Préparation, Prévisualisation, Modélisation,
 * Dev, Paramètres) et, dessous, les groupes d'outils : Projet / Interface / Imprimante, puis ceux de l'espace courant
 * (Préparation : outils du plateau ; Prévisualisation : panneaux ; Modélisation : outils CAD apportés par portail).
 */
export const Sidebar: React.FC<SidebarProps> = ({ nav, file }) => {
  const { activeTab, isPreviewActive, goTo, tools } = nav;
  const previewTab = usePreviewTab();
  const ribbonRef = useRef<HTMLDivElement>(null);
  const isPrep = activeTab === '3d-view' && !isPreviewActive;

  return (
    <div
      ref={ribbonRef}
      className={styles.ribbon}
      data-apex-chrome-panel
      data-apex-toolbar
      data-apex-intro-hide
      data-apex-tooltip="Ruban d'Apex Studio : onglets des espaces de travail, projet, son de l'interface, imprimante et outils de l'espace courant."
    >
      <TopTabs activeTab={activeTab} isPreviewActive={isPreviewActive} onTabClick={goTo} onLayerClick={() => goTo('layers')} />

      {activeTab !== 'developer' && (
        <RibbonSpaceGroups file={file} space={ribbonSpace(activeTab, isPreviewActive)} tools={tools} previewTab={previewTab} />
      )}
      {isPrep && <ToolBoxes tool={tools.activeTool} anchorRef={ribbonRef} />}
    </div>
  );
};
