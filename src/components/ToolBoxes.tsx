import React from 'react';
import { isReliefTool } from '@/utils/objectTools';
import CutBox from './CutBox';
import ReliefBox from './ReliefBox';
import type { SidebarTool } from './sidebarHooks';
import { AssembleBox, BooleanBox, MeasureBox, SimplifyBox } from './SolidToolBoxes';
import TransformBox from './TransformBox';

type Anchor = React.RefObject<HTMLDivElement | null>;

const BOXES: Partial<Record<SidebarTool, React.FC<{ anchorRef: Anchor }>>> = {
  cut: CutBox,
  boolean: BooleanBox,
  simplify: SimplifyBox,
  measure: MeasureBox,
  assemble: AssembleBox,
};

/** Boîte de l'outil actif de Préparation, accrochée sous la barre d'outils. */
export const ToolBoxes: React.FC<{ tool: SidebarTool; anchorRef: Anchor }> = ({ tool, anchorRef }) => {
  if (tool === 'move' || tool === 'rotate' || tool === 'scale') return <TransformBox tool={tool} anchorRef={anchorRef} />;
  if (isReliefTool(tool)) return <ReliefBox key={tool} tool={tool} anchorRef={anchorRef} />;
  const Box = BOXES[tool];
  return Box ? <Box anchorRef={anchorRef} /> : null;
};
