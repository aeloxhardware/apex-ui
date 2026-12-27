import React from 'react';
import type { useViewCube } from './useViewCube';
import { GIZMO_CENTER as CENTER, GIZMO_SIZE as SIZE } from './viewCubeGeometry';
import styles from './ViewCube.module.scss';

type Cube = ReturnType<typeof useViewCube>;

const POINT_R = 8;

/** Dessin du gizmo d'axes : cliquer un point oriente la caméra le long de son axe. */
export const ViewCubeGizmo: React.FC<{ points: Cube['points']; onPointClick: Cube['clickPoint']; size?: number }> = ({
  points,
  onPointClick,
  size = SIZE,
}) => (
  <svg width={size} height={size} viewBox={`0 0 ${SIZE} ${SIZE}`} className={styles.gizmo}>
    {points.map((p) => (
      <g key={p.key} className={styles.point} onClick={() => onPointClick(p)}>
        {p.label && <line x1={CENTER} y1={CENTER} x2={p.sx} y2={p.sy} stroke={p.color} strokeWidth={2} pointerEvents="none" />}
        <circle cx={p.sx} cy={p.sy} r={POINT_R} fill={p.color} />
        {p.label && (
          <text x={p.sx} y={p.sy} textAnchor="middle" dominantBaseline="central" className={styles.label}>
            {p.label}
          </text>
        )}
      </g>
    ))}
  </svg>
);
