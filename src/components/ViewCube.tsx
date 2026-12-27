import React from 'react';
import styles from './ViewCube.module.scss';
import { CustomTooltip } from './CustomTooltip';
import { GlassPanel } from './GlassPanel';
import { ApexButton } from './apex-ui';
import { OrbitView, Home } from '@/lib/icons';
import { useViewCube } from './useViewCube';
import { ViewCubeGizmo } from './ViewCubeGizmo';
import { GIZMO_TIP, HOME_VIEW_TIP, ORBIT_TIP } from './viewCubeTips';

// Chaque bouton occupe la moitié de la hauteur de la carte : son enveloppe d'infobulle doit donc s'étirer.
const HALF_WRAPPER: React.CSSProperties = { flex: 1, minHeight: 0 };
export const ViewCube: React.FC = () => {
  const { orbitOn, toggleOrbit, points, clickPoint, goHome } = useViewCube();

  return (
    <GlassPanel portal flush radius={8} className={styles.container} contentClassName={styles.content}>
      <div className={styles.buttons}>
        <CustomTooltip wrapperStyle={HALF_WRAPPER} {...ORBIT_TIP}>
          <ApexButton icon active={orbitOn} className={`${styles.half} ${styles.halfTop}`} onClick={toggleOrbit} aria-label="Vue orbitale">
            <OrbitView size={18} />
          </ApexButton>
        </CustomTooltip>
        <CustomTooltip wrapperStyle={HALF_WRAPPER} {...HOME_VIEW_TIP}>
          <ApexButton icon className={`${styles.half} ${styles.halfBottom}`} onClick={goHome} aria-label="Accueil">
            <Home size={18} />
          </ApexButton>
        </CustomTooltip>
      </div>
      <CustomTooltip {...GIZMO_TIP}>
        <ViewCubeGizmo points={points} onPointClick={clickPoint} />
      </CustomTooltip>
    </GlassPanel>
  );
};
