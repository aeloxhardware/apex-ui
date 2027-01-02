import React from 'react';
import { bottomTip } from '@/components/edit-node/bottomTooltip';

import { positionInRange, type AxisRow } from '@/utils/axisRows';
import { formatNumber } from './bandFormat';
import styles from './PreviewBand.module.scss';

const Gauge: React.FC<{ row: AxisRow }> = ({ row }) => {
  if (!row.range) return <span />;
  return (
    <span className={styles.gauge}>
      <span className={styles.bound}>{formatNumber(row.range[0])}</span>
      <span className={styles.bar}>
        <span className={styles.mark} style={{ left: `${positionInRange(row.value, row.range) * 100}%` }} />
      </span>
      <span className={styles.bound}>{formatNumber(row.range[1])}</span>
    </span>
  );
};

export const AxesColumn: React.FC<{ rows: AxisRow[] }> = ({ rows }) => (
  <section className={styles.column}>
    <header className={styles.head}>
      <span className={styles.title}>Axes</span>
    </header>
    <div className={styles.axes}>
      {rows.map((row) => (
        <div key={row.name} className={styles.axis} {...bottomTip(`${row.name} de la tête`, row.tip)}>
          <span className={styles.axisName} data-axis={row.name}>
            {row.name}
          </span>
          <span className={styles.axisValue}>
            {formatNumber(row.value, row.digits)} {row.unit}
          </span>
          <Gauge row={row} />
        </div>
      ))}
    </div>
    <p className={styles.note}>Collisions : non transmises par le moteur.</p>
  </section>
);
