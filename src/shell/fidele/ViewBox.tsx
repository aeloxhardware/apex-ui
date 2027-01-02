import React from 'react';
import { CustomTooltip } from '@/components/CustomTooltip';
import type { useViewCube } from '@/components/useViewCube';
import { ViewCubeGizmo } from '@/components/ViewCubeGizmo';
import { GIZMO_TIP } from '@/components/viewCubeTips';
import { useModelEdges } from '@/utils/modelEdgePrefs';
import styles from './Floating.module.scss';
import { useCommands } from './actions';
import { FnButton } from './FnButton';

/** Cube plein ; ses arêtes passent en orange quand celles des modèles sont tracées. */
const EdgesButton: React.FC = () => <FnButton id="w.aretes" icon={useModelEdges() ? 'box-edges' : 'box-solid'} />;

/** Montre la projection en cours. */
export const PerspectiveButton: React.FC<{ iconSize?: number }> = ({ iconSize = 16 }) => {
  const flat = useCommands().actions['v.ortho']?.active;
  return <FnButton id="w.persp" icon={flat ? 'o:apex/vue-orthogonale' : 'o:apex/vue-perspective'} iconSize={iconSize} />;
};

/** Repère de vue : gizmo d'axes, vue d'origine, vue orbitale, perspective, affichage, arêtes des modèles. `below` : sous la barre d'outils. */
export const ViewBox: React.FC<{ cube: ReturnType<typeof useViewCube>; below: boolean }> = ({ cube, below }) => (
  <div
    data-apex-viewbox=""
    className={below ? `${styles.viewBox} ${styles.viewBoxBelow}` : styles.viewBox}
    data-apex-chrome-panel
    data-apex-tooltip="Repère de vue : orientation de la caméra et modes d'affichage."
  >
    <CustomTooltip {...GIZMO_TIP}>
      <ViewCubeGizmo points={cube.points} onPointClick={cube.clickPoint} size={60} />
    </CustomTooltip>
    <div className={styles.viewButtons}>
      <FnButton id="w.accueil" />
      <FnButton id="w.orbite" />
      <PerspectiveButton />
      <FnButton id="w.ajuster" />
      <FnButton id="w.menu" />
      <EdgesButton />
    </div>
  </div>
);
