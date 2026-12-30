import React from 'react';
import { CustomTooltip } from '@/components/CustomTooltip';
import type { useViewCube } from '@/components/useViewCube';
import { ViewCubeGizmo } from '@/components/ViewCubeGizmo';
import { GIZMO_TIP } from '@/components/viewCubeTips';
import styles from './Floating.module.scss';
import { FnButton } from './FnButton';

/** Repère de vue : gizmo d'axes, vue d'origine, vue orbitale, perspective, affichage. `below` : sous la barre d'outils. */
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
      <FnButton id="w.persp" icon="axes-relative" />
      <FnButton id="w.ajuster" />
      <FnButton id="w.menu" />
    </div>
  </div>
);
