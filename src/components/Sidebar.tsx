import React, { useState, useRef } from 'react';
import { importModelsOneByOne } from '@/utils/importModels';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import TransformBox from './TransformBox';
import CutBox from './CutBox';
import styles from './Sidebar.module.scss';
import { usePreviewTab } from './PreviewUpperTabs';
import { iconVariants } from './sidebarData';
import { useToolbarGeometry, useTabIndicator, useToolShortcuts, useSpaceEntryEvents, useViewportToolReset, type SidebarTool } from './sidebarHooks';
import { TopTabs, SlicerIcons, PreviewTabsSlot } from './SidebarParts';
import { makePlaySpaceTransition, makeTopTabClick, makeEnterPreview, toolbarMotion } from './sidebarTransitions';

import { useTabKeySwitch } from './useTabKeySwitch';
import { emitApex } from '@/events/apexEvents';
interface SidebarProps {
  activeTab: '3d-view' | 'settings' | 'developer' | 'params' | 'home';
  /**
   * `toPreview` n'est vrai que pour l'unique cas où `tab === 'box'` signifie « vers
   * Prévisualisation » plutôt que « vers Préparation » (cf. handleLayerClick, branche `entering`) —
   * Index.tsx en a besoin pour savoir, en sortant de Modélisation, vers quelle forme (pilule ou
   * panneaux de Prévisualisation) jouer le morph.
   */
  onTabChange: (tab: 'box' | 'settings' | 'developer' | 'params' | 'home', toPreview?: boolean) => void;
  onOpenModel?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
}) => {
  const [activeTool, setActiveToolState] = useState<SidebarTool>('select');
  // Le menu d'auto-disposition est un outil de la barre au même titre que les autres : un seul à la fois.
  const [arrangeOpen, setArrangeOpen] = useState(false);
  const setActiveTool = (tool: SidebarTool) => { setActiveToolState(tool); setArrangeOpen(false); };
  const handleArrangeOpenChange = (open: boolean) => {
    setArrangeOpen(open);
    if (!open || activeTool === 'select') return;
    setActiveToolState('select');
    emitApex('apex-tool-changed', { tool: 'select' });
  };
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const previewTab = usePreviewTab();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelingSlotRef = useRef<HTMLDivElement>(null);
  /** L'onglet « Modélisation » porte la valeur 'settings'. */
  const isModeling = activeTab === 'settings';
  /** Accueil et Paramètres : le viewport et ses outils n'ont plus de sens, la barre d'outils fondu-glisse en dehors. */
  const hideToolbar = ['params', 'home', 'developer'].includes(activeTab); // pilule d'outils masquée (Paramètres, Accueil, Dev)
  const geo = useToolbarGeometry(isModeling, isPreviewActive);
  const { fromGeometry, setFromGeometry, boxWidth, bottomToolbarRef, targetGeometry, sketchReshape, setSketchReshape } = geo;
  const indicator = useTabIndicator(activeTab, activeTool);

  // Outil de Préparation, retenu tant qu'on est dans cet espace (hors Prévisualisation) : retrouvé au retour.
  const prepToolRef = useRef<SidebarTool>('select');
  if (activeTab === '3d-view' && activeTool !== 'layers') prepToolRef.current = activeTool;

  const transitionCtx = {
    bottomToolbarRef, targetGeometry, setFromGeometry, setSketchReshape, isModeling, onTabChange, setActiveTool, setIsPreviewActive,
    activeTool, prepTool: prepToolRef.current,
  };
  const playSpaceTransition = makePlaySpaceTransition(transitionCtx);
  const handleTopTabClick = makeTopTabClick(transitionCtx, playSpaceTransition);
  const enterPreview = makeEnterPreview(transitionCtx, playSpaceTransition);

  const handleToolClick = (tool: 'select' | 'move' | 'rotate' | 'scale' | 'texture' | 'cut') => {
    const newTool = activeTool === tool ? 'select' : tool;
    setActiveTool(newTool);
    emitApex('apex-tool-changed', { tool: newTool });
  };


  const handleLayerClick = () => {
    const entering = activeTool !== 'layers';

    if (entering) {
      enterPreview();
    } else {
      playSpaceTransition('box', () => {
        setActiveTool('select');
        setIsPreviewActive(false);
        emitApex('apex-tool-changed', { tool: 'select' });
        emitApex('apex-preview-toggled', { active: false });
      });
    }
  };

  useSpaceEntryEvents({ activeTab, isPreviewActive, isModeling, handleTopTabClick, enterPreview });
  useTabKeySwitch(activeTab, isPreviewActive, (tab) => (tab === 'layers' ? handleLayerClick() : handleTopTabClick(tab)));
  useViewportToolReset(setActiveToolState);
  useToolShortcuts(activeTool, isPreviewActive, (tool) => {
    setActiveTool(tool);
    emitApex('apex-tool-changed', { tool });
  }, () => undefined);

  return (
    <div className={styles.container} data-apex-chrome-panel>
      <TopTabs
        topToolbarRef={indicator.topToolbarRef} buttonRefs={indicator.buttonRefs} indicatorStyle={indicator.indicatorStyle}
        indicatorOnLogo={indicator.indicatorOnLogo} activeTab={activeTab} isPreviewActive={isPreviewActive}
        onTabClick={handleTopTabClick} onLayerClick={handleLayerClick}
      />

      {/* Bottom Toolbar (Action, Manipulation 3D) — UN SEUL conteneur physique pour les 3
          modes (slicer / prévisualisation / modélisation) : il ne se démonte jamais, il se
          vide de ses icônes, se déplace et se déforme, puis affiche les icônes du mode
          suivant. En mode modélisation les boutons CAD ne sont pas rendus ici : ils vivent
          dans ModelingSidebar (toute la logique de features y reste), qui les injecte dans
          `modelingSlotRef` via un portail — même noeud DOM, contenu apporté par le
          propriétaire de sa logique. */}
      <motion.div
        // Enveloppe indépendante du morph de forme ci-dessous (fromGeometry/targetGeometry) :
        // en Paramètres, le pilule d'outils du viewport n'a plus lieu d'être affichée — elle
        // fondu-glisse en dehors plutôt que de se déformer vers un gabarit qui n'existe pas
        // pour cet espace.
        animate={{ opacity: hideToolbar ? 0 : 1, y: hideToolbar ? 24 : 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{ pointerEvents: hideToolbar ? 'none' : 'auto' }}
      >
      <motion.div
        ref={bottomToolbarRef}
        data-apex-toolbar
        className={clsx(styles.toolbar, styles.bottomToolbar)}
        initial={false}
        {...toolbarMotion(fromGeometry, targetGeometry, sketchReshape, isModeling || boxWidth !== null ? targetGeometry.width : "auto")}
        style={{ originX: 0.5, originY: 0.5, pointerEvents: 'auto' }}
      >
          <SlicerIcons hidden={isPreviewActive || isModeling} activeTool={arrangeOpen ? null : activeTool} onToolClick={handleToolClick} onUploadClick={() => fileInputRef.current?.click()} arrangeOpen={arrangeOpen} onArrangeOpenChange={handleArrangeOpenChange} />

        <PreviewTabsSlot visible={isPreviewActive && !isModeling} previewTab={previewTab} />

        {/* Mode modélisation : mêmes noeud et animation de conteneur que le mode slicer —
            seul le contenu diffère. Les boutons CAD eux-mêmes (logique de features) sont
            possédés par ModelingSidebar, qui les injecte ici via un portail (voir
            modelingSlotRef) plutôt que d'être dupliqués ou recréés dans ce composant. */}
        <motion.div
          custom={0}
          variants={iconVariants}
          animate={isModeling ? "visible" : "hidden"}
          initial="hidden"
          ref={modelingSlotRef}
          id="apex-modeling-toolbar-slot"
          className={styles.modelingSlot}
        />

        {!isPreviewActive && !isModeling && (activeTool === 'move' || activeTool === 'rotate' || activeTool === 'scale') && (
          <TransformBox tool={activeTool} anchorRef={bottomToolbarRef} />
        )}
        {!isPreviewActive && !isModeling && activeTool === 'cut' && <CutBox anchorRef={bottomToolbarRef} />}

        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept=".stl,.glb,.gltf"
          multiple
          onChange={(e) => {
            if (e.target.files?.length) {
              void importModelsOneByOne(Array.from(e.target.files));
            }
            // Réinitialise la valeur pour pouvoir réimporter exactement le même fichier
            // à la suite (sinon le navigateur ne redéclenche pas onChange).
            e.target.value = '';
          }}
        />
      </motion.div>
      </motion.div>
    </div>
  );
};