import React from 'react';
import clsx from 'clsx';
import { flamePath, leadTo, leadToBoth, ORB, orbPath, thrusterPath, thrusterPlace, VIEW, type Dead } from './schemaShape';
import styles from './DevPanel.module.scss';

const ORB_DOTS = orbPath();
const THRUSTER_DOTS = thrusterPath();
const FLAME = flamePath();
/** Un trait par bouton : gauche, les deux, droite ; les boutons sont centrés sous leurs départs (`DevPanel.module.scss`). */
const LEADS = [
  { key: 'left', ...leadTo(-1, 80) },
  { key: 'both', ...leadToBoth() },
  { key: 'right', ...leadTo(1, 360) },
];

const leadOf = ([left, right]: Dead) => (left && right ? 'both' : left ? 'left' : right ? 'right' : null);

/** L'Assistant de face, propulseurs allumés ; `aimed` : ceux que le bouton survolé éteindrait. */
export const AssistantSchema: React.FC<{ aimed: Dead }> = ({ aimed }) => (
  <svg className={styles.schema} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} aria-hidden="true">
    {LEADS.map(({ key, path, ends }) => (
      <g key={key} className={clsx(styles.lead, leadOf(aimed) === key && styles.aimed)}>
        <path d={path} />
        {ends.map(({ x, y }) => (
          <circle key={x} cx={x} cy={y} r={2.5} />
        ))}
      </g>
    ))}
    <path className={styles.dots} d={ORB_DOTS} />
    <circle className={styles.pupil} cx={ORB.x} cy={ORB.y} r={5} />
    {([-1, 1] as const).map((side, i) => (
      <g key={side} transform={thrusterPlace(side)} className={clsx(styles.thruster, aimed[i] && styles.out)}>
        <path className={styles.dots} d={THRUSTER_DOTS} />
        <path className={styles.flame} d={FLAME} />
      </g>
    ))}
  </svg>
);
