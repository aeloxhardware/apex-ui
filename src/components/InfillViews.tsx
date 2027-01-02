import React from 'react';
import { infillLayer, SIZE, type Polyline } from '@/utils/infillGeometry';
import styles from './InfillGuideDialog.module.scss';

const OPEN = 16;
const DENSE = 8;
const STACK = 4;
/** Écart vertical entre deux couches de la vue en volume. */
const LIFT = 34;
/** Couche montrée seule : assez haute pour les motifs qui poussent en montant. */
const SHOWN = 2;

const toPath = (lines: Polyline[], at: (x: number, y: number) => [number, number] = (x, y) => [x, y]): string =>
  lines
    .map(
      (line) =>
        'M' +
        line
          .map(([x, y]) =>
            at(x, y)
              .map((v) => v.toFixed(1))
              .join(' '),
          )
          .join('L'),
    )
    .join('');

const Plate: React.FC<{ pattern: string; layer?: number; spacing?: number; previous?: boolean }> = ({
  pattern,
  layer = SHOWN,
  spacing = OPEN,
  previous = false,
}) => (
  <svg viewBox={`-3 -3 ${SIZE + 6} ${SIZE + 6}`} className={styles.drawing} aria-hidden="true">
    <rect width={SIZE} height={SIZE} className={styles.wall} />
    {previous && <path d={toPath(infillLayer(pattern, layer - 1, spacing))} className={styles.under} />}
    <path d={toPath(infillLayer(pattern, layer, spacing))} className={styles.bead} />
  </svg>
);

const OUTLINE: Polyline = [
  [0, 0],
  [SIZE, 0],
  [SIZE, SIZE],
  [0, SIZE],
  [0, 0],
];

/** Perspective isométrique : la couche `rank` est posée au-dessus des précédentes. */
const iso =
  (rank: number) =>
  (x: number, y: number): [number, number] => [(x - y) * 0.86 + 90, (x + y) * 0.4 + (STACK - 1 - rank) * LIFT];

const Stack: React.FC<{ pattern: string }> = ({ pattern }) => (
  <svg viewBox="0 -4 180 192" className={styles.drawing} aria-hidden="true">
    {Array.from({ length: STACK }, (_, rank) => (
      <g key={rank}>
        <path d={toPath([OUTLINE], iso(rank))} className={styles.plate} />
        <path d={toPath(infillLayer(pattern, rank, OPEN), iso(rank))} className={styles.bead} />
      </g>
    ))}
  </svg>
);

const VIEWS = [
  {
    title: 'Une couche, vue de dessus',
    help: 'Le tracé d’une couche dans une pièce carrée.',
    draw: (pattern: string) => <Plate pattern={pattern} />,
  },
  {
    title: 'Deux couches superposées',
    help: 'En gris la couche du dessous, en orange la suivante.',
    draw: (pattern: string) => <Plate pattern={pattern} layer={3} previous />,
  },
  {
    title: 'Empilement en volume',
    help: 'Quatre couches successives, écartées pour les distinguer, vues en perspective, de la plus basse à la plus haute.',
    draw: (pattern: string) => <Stack pattern={pattern} />,
  },
  {
    title: 'Densité plus forte',
    help: 'La même couche avec des cordons deux fois plus rapprochés.',
    draw: (pattern: string) => <Plate pattern={pattern} spacing={DENSE} />,
  },
];

/** Les vues d'un motif : schémas de principe, calculés ici et non par le moteur. */
export const InfillViews: React.FC<{ pattern: string }> = ({ pattern }) => (
  <div className={styles.views}>
    {VIEWS.map((view) => (
      <figure key={view.title} className={styles.view} data-apex-tooltip={`${view.title} : ${view.help}`}>
        {view.draw(pattern)}
        <figcaption>{view.title}</figcaption>
      </figure>
    ))}
  </div>
);
