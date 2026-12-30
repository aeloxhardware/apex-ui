import React, { useRef, useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, Reorder, motion } from 'framer-motion';
import { AmsAddSlot } from './AmsPlus';
import { AmsSlot } from './AmsSlot';
import type { GhostSpool } from './AmsSpoolFace';
import { SLOT_HIDDEN, SLOT_TRANSITION } from './amsMotion';
import { AMS_MAX_SPOOLS, amsLayout, type AmsMetrics } from './amsLayout';
import type { AmsEntry } from './amsSpoolsState';
import { warmUpExplosions } from './spoolExplosion';
import { useSpoolTrips } from './spoolTrips';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { AMS_AREA_TIP, materialsTip } from '@/utils/amsTooltips';
import type { FilamentProfile } from '@/utils/filamentCatalog';
import styles from './AmsBox.module.scss';

// Rectangle 240 × 176 px, largeur réglée sur 4 bobines (le cas le plus courant) ; la partie haute (110 px) porte les bobines.
// `maxSize` est ici la LARGEUR d'une bobine ; la hauteur est fixe (94 px, celle d'une bobine à pleine largeur) : réduire une bobine ne change que sa largeur.
const SPOOL_HEIGHT = 94;
// caseW = largeur de l'arborescence des modèles (ModelStatusBox) et de l'emplacement (AmsCard).
const METRICS: AmsMetrics = { caseW: 293, pad: 8, maxSize: 52, gapRatio: 0.1 };
// Version réduite, pour un panneau fixe.
const COMPACT_HEIGHT = 78;
const COMPACT_METRICS: AmsMetrics = { caseW: 286, pad: 8, maxSize: 43, gapRatio: 0.116 };

export interface AmsBoxProps {
  entries: AmsEntry[];
  profiles: ReadonlyMap<string, FilamentProfile>;
  /** Glisser-déposer : nouvel ordre des identifiants (le numéro d'une bobine suit sa position). */
  onReorder: (ids: string[]) => void;
  /** Clic sur une bobine : fiche de son profil. */
  onOpenSheet: (id: string, from: DOMRect) => void;
  /** Clic sur la partie basse : tous les filaments, chacun avec sa fiche. */
  onOpenAll: () => void;
  /** « + » : ajouter un matériau à la position `at`, le menu s'ouvrant près de `anchor`. */
  onAdd: (at: number, anchor: HTMLElement) => void;
  /** Bobine lâchée sur la poubelle : la retirer. */
  onRemove: (id: string) => void;
  /** Bobine dont la fiche est ouverte : son emplacement est vide. */
  hiddenId?: string | null;
  /** Bobines plus petites, dans un boîtier de 109 px de haut. */
  compact?: boolean;
}

/** Rangée des numéros, sous les bobines : même largeur, mêmes écarts et mêmes animations que les bobines. */
const NumberRow: React.FC<{ count: number; size: number; gap: number }> = ({ count, size, gap }) => (
  <div className={styles.track}>
    <AnimatePresence initial={false}>
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          className={styles.number}
          initial={SLOT_HIDDEN}
          animate={{ width: size, marginLeft: i === 0 ? 0 : gap, opacity: 1 }}
          exit={SLOT_HIDDEN}
          transition={SLOT_TRANSITION}
        >
          {i + 1}
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

/**
 * Glissement en cours. Une bobine sortie de l'AMS et tenue à la souris compte comme si elle y glissait encore : l'AMS
 * l'attend, poubelle affichée. `out` : au moins une bobine est dehors, le boîtier reste déplié.
 */
function useAmsDrag() {
  const [slotDrag, setDrag] = useState({ dragging: false, near: false });
  const trips = useSpoolTrips();
  const held = trips.find((t) => t.phase === 'held');
  const drag = held ? { dragging: true, near: held.over === 'trash' } : slotDrag;
  return { drag, setDrag, out: trips.length > 0 };
}

/** Cotes des bobines : pleines, ou réduites (panneau du thème Fidèle). */
const sizeOf = (compact: boolean | undefined) =>
  compact ? { metrics: COMPACT_METRICS, height: COMPACT_HEIGHT } : { metrics: METRICS, height: SPOOL_HEIGHT };

/**
 * AMS vu de face : bobines dans la partie haute, leur numéro dessous dans la partie basse (plus sombre, cliquable :
 * elle ouvre tous les filaments). Il montre 4 bobines ; au-delà, le bout s'estompe (masque animé par --apex-fade) et le
 * survol allonge le boîtier, jusqu'à 12 bobines. Au-delà de 12 le bout reste estompé même au survol.
 */
export const AmsBox: React.FC<AmsBoxProps> = ({
  entries,
  profiles,
  onReorder,
  onOpenSheet,
  onOpenAll,
  onAdd,
  onRemove,
  hiddenId = null,
  compact,
}) => {
  const count = entries.length;
  const metrics = sizeOf(compact).metrics;
  const trashRef = useRef<HTMLButtonElement>(null);
  const { drag, setDrag, out } = useAmsDrag();
  // Le « + » de fin est un emplacement de bobine vide : il compte comme une bobine dans la mise en page.
  const hasAddSlot = count < AMS_MAX_SPOOLS;
  const layout = amsLayout(count + (hasAddSlot ? 1 : 0), metrics);
  const ghosts: GhostSpool[] = entries.map((entry) => ({ entry, profile: profiles.get(entry.key) }));
  const vars = {
    '--w-collapsed': `${layout.collapsedW}px`,
    '--w-expanded': `${layout.expandedW}px`,
    '--pad': `${metrics.pad}px`,
    '--h': `${sizeOf(compact).height}px`,
  } as React.CSSProperties;

  return (
    <div
      className={clsx(
        styles.ams,
        layout.overflowing && styles.overflowing,
        layout.truncated && styles.truncated,
        compact && styles.compact,
        drag.dragging && styles.dragging,
        out && styles.open,
      )}
      style={vars}
      data-ams-box=""
      onPointerEnter={warmUpExplosions}
      data-apex-tooltip={AMS_AREA_TIP}
    >
      <div className={styles.top}>
        <Reorder.Group as="div" axis="x" values={entries.map((e) => e.id)} onReorder={onReorder} className={styles.track}>
          <AnimatePresence initial={false}>
            {ghosts.map((self, i) => (
              <AmsSlot
                key={self.entry.id}
                self={self}
                prev={ghosts[i - 1]}
                index={i}
                layout={layout}
                onOpen={onOpenSheet}
                onAdd={onAdd}
                trashRef={trashRef}
                near={drag.near}
                onDragState={(dragging, near) => setDrag({ dragging, near })}
                onRemove={onRemove}
                hidden={hiddenId === self.entry.id}
              />
            ))}
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {hasAddSlot && (
              <AmsAddSlot layout={layout} onAdd={(el) => onAdd(count, el)} dragging={drag.dragging} near={drag.near} buttonRef={trashRef} />
            )}
          </AnimatePresence>
        </Reorder.Group>
      </div>
      <div
        className={styles.bottom}
        role="button"
        tabIndex={0}
        aria-label="Afficher les filaments sélectionnés"
        onClick={onOpenAll}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onOpenAll();
        }}
        {...bottomTip('Matériaux', materialsTip(count))}
      >
        <NumberRow count={count} size={layout.size} gap={layout.gap} />
        {layout.truncated && <div className={styles.more}>Cliquer pour afficher tous les filaments, {count} filaments au total</div>}
      </div>
    </div>
  );
};
