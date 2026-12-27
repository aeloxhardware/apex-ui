import React, { memo } from 'react';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { formatNumber, sectionLabel } from './bandFormat';
import { tickRanks, unitAt, unitAtRatio, unitStart, type BandModel } from './bandModel';
import { sectionColor } from './sectionColors';
import styles from './PreviewBand.module.scss';

/** Largeur minimale (part de la frise) pour écrire le nom d'une section dedans. */
const LABEL_MIN_SHARE = 0.14;
const PAGE_STEP = 10;

/** Sections et graduations : ne dépendent que du fichier, pas de la lecture. */
const Spans = memo(({ model }: { model: BandModel }) => (
  <>
    {model.sections.map((section, i) => {
      const share = (section.last - section.first + 1) / model.count;
      return (
        <span key={section.first} className={styles.span} style={{ flexGrow: share, background: sectionColor(section, i) }}>
          {share >= LABEL_MIN_SHARE ? sectionLabel(section) : ''}
        </span>
      );
    })}
  </>
));
Spans.displayName = 'Spans';

const Ticks = memo(({ count }: { count: number }) => (
  <div className={styles.ticks}>
    {tickRanks(count).map((rank) => (
      <span key={rank}>{formatNumber(rank)}</span>
    ))}
  </div>
));
Ticks.displayName = 'Ticks';

/** Unité visée par une touche ; null pour une touche sans effet. */
function keyTarget(key: string, unit: number, count: number): number | null {
  const moves: Record<string, number> = {
    ArrowLeft: unit - 1,
    ArrowDown: unit - 1,
    ArrowRight: unit + 1,
    ArrowUp: unit + 1,
    PageDown: unit - PAGE_STEP,
    PageUp: unit + PAGE_STEP,
    Home: 0,
    End: count - 1,
  };
  return moves[key] ?? null;
}

interface FriezeProps {
  model: BandModel;
  t: number;
  ratio: number;
  seek: (index: number) => void;
}

/** Les couches dans l'ordre d'impression, avec la poignée : glisser ou flèches sautent au début d'une couche. */
export const Frieze: React.FC<FriezeProps> = ({ model, t, ratio, seek }) => {
  const unit = unitAt(model, t);
  const byLayer = model.unit === 'layer';
  const name = byLayer ? 'Rang de couche' : 'Point de trajectoire';
  const fromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0) seek(unitStart(model, unitAtRatio(model, (e.clientX - rect.left) / rect.width)));
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = keyTarget(e.key, unit, model.count);
    if (target === null) return;
    e.preventDefault();
    seek(unitStart(model, target));
  };
  return (
    <div>
      <div
        className={styles.frieze}
        role="slider"
        tabIndex={0}
        aria-label={name}
        aria-valuemin={1}
        aria-valuemax={model.count}
        aria-valuenow={unit + 1}
        aria-valuetext={`${byLayer ? 'couche' : 'point'} ${unit + 1} sur ${model.count}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) fromPointer(e);
        }}
        onKeyDown={onKeyDown}
        {...bottomTip(name, "Glisser ou utiliser les flèches pour aller à un endroit de l'ordre d'impression.")}
      >
        <div className={styles.spans}>
          <Spans model={model} />
          <div className={styles.rest} style={{ left: `${ratio * 100}%` }} />
        </div>
        <div className={styles.handle} style={{ left: `${ratio * 100}%` }} />
      </div>
      <Ticks count={model.count} />
    </div>
  );
};
