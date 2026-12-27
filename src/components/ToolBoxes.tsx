import React from 'react';
import CutBox from './CutBox';
import type { SidebarTool } from './sidebarHooks';
import TransformBox from './TransformBox';

/** Boîte de l'outil actif de Préparation (Déplacer / Pivoter / Échelle, Couper), accrochée sous la barre d'outils. */
export const ToolBoxes: React.FC<{ tool: SidebarTool; anchorRef: React.RefObject<HTMLDivElement | null> }> = ({ tool, anchorRef }) => {
  if (tool === 'cut') return <CutBox anchorRef={anchorRef} />;
  if (tool === 'move' || tool === 'rotate' || tool === 'scale') return <TransformBox tool={tool} anchorRef={anchorRef} />;
  return null;
};
