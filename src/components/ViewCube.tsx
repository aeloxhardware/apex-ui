import React from 'react';
import styles from './ViewCube.module.scss';
import { CustomTooltip } from './CustomTooltip';
import { GlassPanel } from './GlassPanel';
import { ApexButton } from './apex-ui';
import { BoxEdges, BoxSolid, Home, OrbitView } from '@/lib/icons';
import { toggleModelEdges, useModelEdges } from '@/utils/modelEdgePrefs';
import { useViewCube } from './useViewCube';
import { ViewCubeGizmo } from './ViewCubeGizmo';
import { EDGES_OFF, EDGES_TIP, GIZMO_TIP, HOME_VIEW_TIP, ORBIT_TIP } from './viewCubeTips';

// Chaque bouton occupe le tiers de la hauteur de la carte : son enveloppe d'infobulle doit donc s'étirer.
const THIRD_WRAPPER: React.CSSProperties = { flex: 1, minHeight: 0 };

/** `isPreview` : la vue montre le G-code, pas les modèles ; le bouton des arêtes est éteint. */
export const ViewCube: React.FC<{ isPreview: boolean }> = ({ isPreview }) => {
  const { orbitOn, toggleOrbit, points, clickPoint, goHome } = useViewCube();
  const edges = useModelEdges();

  return (
    <GlassPanel portal flush radius={8} className={styles.container} contentClassName={styles.content}>
      <div className={styles.buttons}>
        <CustomTooltip wrapperStyle={THIRD_WRAPPER} {...ORBIT_TIP}>
          <ApexButton
            icon
            active={orbitOn}
            className={`${styles.third} ${styles.thirdTop}`}
            onClick={toggleOrbit}
            aria-label="Vue orbitale"
          >
            <OrbitView size={18} />
          </ApexButton>
        </CustomTooltip>
        <CustomTooltip wrapperStyle={THIRD_WRAPPER} {...HOME_VIEW_TIP}>
          <ApexButton icon className={styles.third} onClick={goHome} aria-label="Accueil">
            <Home size={18} />
          </ApexButton>
        </CustomTooltip>
        <CustomTooltip wrapperStyle={THIRD_WRAPPER} {...EDGES_TIP} description={isPreview ? EDGES_OFF : EDGES_TIP.description}>
          <ApexButton
            icon
            active={edges}
            disabled={isPreview}
            className={`${styles.third} ${styles.thirdBottom}`}
            onClick={toggleModelEdges}
            aria-label={EDGES_TIP.content}
          >
            {edges ? <BoxEdges size={18} className={styles.edgesShown} /> : <BoxSolid size={18} />}
          </ApexButton>
        </CustomTooltip>
      </div>
      <CustomTooltip {...GIZMO_TIP}>
        <ViewCubeGizmo points={points} onPointClick={clickPoint} />
      </CustomTooltip>
    </GlassPanel>
  );
};
