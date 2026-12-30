import React, { useRef } from 'react';
import { Reorder, useDragControls, type PanInfo } from 'framer-motion';
import clsx from 'clsx';
import { User } from '@/lib/icons';
import { AmsPlusButton } from './AmsPlus';
import { AmsSpoolFace, type GhostSpool } from './AmsSpoolFace';
import { SLOT_HIDDEN, SLOT_TRANSITION } from './amsMotion';
import type { AmsLayout } from './amsLayout';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { spoolSlotTip } from '@/utils/amsTooltips';
import { materialNameOf } from '@/utils/filamentText';
import { amsOrder } from './amsStore';
import { isOutOfBox } from './spoolMotions';
import { takeSpoolOut, useSpoolTrips } from './spoolTrips';
import styles from './AmsBox.module.scss';

/** « + » entre la bobine et la précédente, avec un trait blanc au-dessus et au-dessous (apparaissent ensemble au survol). */
const AmsSlotPlus: React.FC<{
  index: number;
  layout: AmsLayout;
  self: GhostSpool;
  prev: GhostSpool | undefined;
  onAdd: (at: number, anchor: HTMLElement) => void;
}> = ({ index, layout, self, prev, onAdd }) =>
  index > 0 && prev ? (
    <div className={styles.plusZone} style={{ left: -layout.gap / 2 }}>
      <span className={clsx(styles.plusLine, styles.plusLineTop)} />
      <AmsPlusButton
        size={layout.size}
        left={{ spool: prev, edge: -layout.gap / 2 }}
        right={{ spool: self, edge: layout.gap / 2 }}
        onAdd={(el) => onAdd(index, el)}
      />
      <span className={clsx(styles.plusLine, styles.plusLineBottom)} />
    </div>
  ) : null;

interface AmsSlotProps {
  self: GhostSpool;
  /** Bobine précédente (à gauche), pour la copie floutée du « + » qui les sépare. */
  prev: GhostSpool | undefined;
  index: number;
  layout: AmsLayout;
  onOpen: (id: string, from: DOMRect) => void;
  /** Insère un matériau à la position `at` (0 = avant la première bobine). */
  onAdd: (at: number, anchor: HTMLElement) => void;
  /** Poubelle (le « + » de fin) : sa position, si la bobine glissée en est proche, et le retrait au relâchement. */
  trashRef: React.RefObject<HTMLElement | null>;
  near: boolean;
  onDragState: (dragging: boolean, near: boolean) => void;
  onRemove: (id: string) => void;
  /** Fiche ouverte depuis cette bobine : l'emplacement reste vide le temps qu'elle est partie. */
  hidden: boolean;
}

/** Le pointeur (en `x`,`y` dans la page) est-il DANS la poubelle ? */
function nearTrash(trash: HTMLElement | null, x: number, y: number): boolean {
  if (!trash) return false;
  const r = trash.getBoundingClientRect();
  const px = x - window.scrollX;
  const py = y - window.scrollY;
  return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
}

/** Sort la bobine glissée de son emplacement `slot` : elle suit désormais la souris partout (SpoolOutLayer). */
function takeOut(id: string, slot: HTMLElement, event: PointerEvent, home: readonly string[]) {
  const { left, top, width, height } = slot.getBoundingClientRect();
  const label = slot.querySelector('[data-ams-label]');
  takeSpoolOut({
    id,
    home,
    box: { left, top, width, height },
    size: { width: slot.offsetWidth, height: slot.offsetHeight },
    labelPx: label ? parseFloat(getComputedStyle(label).fontSize) : 12,
    pointer: { id: event.pointerId, x: event.clientX, y: event.clientY },
  });
}

/**
 * Appelle `leave` dès que la souris, bouton enfoncé, s'éloigne du boîtier. Lu sur ses mouvements mêmes, et non dans le `onDrag` de
 * framer-motion, qui attend une image : la bobine ne reste pas accrochée au bord quand la vue 3D est lente.
 */
function watchExit(slot: HTMLElement, pointerId: number, leave: (event: PointerEvent) => void) {
  const box = slot.closest('[data-ams-box]');
  const ends = ['pointerup', 'pointercancel'] as const;
  const stop = () => {
    window.removeEventListener('pointermove', onMove, true);
    ends.forEach((type) => window.removeEventListener(type, stop, true));
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== pointerId || !isOutOfBox(box, event.clientX, event.clientY)) return;
    stop();
    leave(event);
  };
  window.addEventListener('pointermove', onMove, true);
  ends.forEach((type) => window.addEventListener(type, stop, true));
}

/** Glissement d'une bobine dans le boîtier : nouvel ordre, poubelle, et sortie dès que la souris s'en éloigne. */
function useSlotDrag(id: string, { trashRef, onDragState, onRemove }: Pick<AmsSlotProps, 'trashRef' | 'onDragState' | 'onRemove'>) {
  const controls = useDragControls();
  const dragged = useRef(false);
  const near = useRef(false);
  const grab = (event: React.PointerEvent<HTMLElement>) => {
    controls.start(event);
    if (event.button !== 0) return;
    const slot = event.currentTarget;
    const home = amsOrder();
    watchExit(slot, event.pointerId, (at) => {
      near.current = false;
      takeOut(id, slot, at, home);
      controls.stop();
    });
  };
  const handlers = {
    onDragStart: () => {
      dragged.current = true;
      near.current = false;
      onDragState(true, false);
    },
    onDrag: (_: unknown, info: PanInfo) => {
      const now = nearTrash(trashRef.current, info.point.x, info.point.y);
      if (now === near.current) return;
      near.current = now;
      onDragState(true, now);
    },
    onDragEnd: () => {
      const drop = near.current;
      near.current = false;
      onDragState(false, false);
      if (drop) onRemove(id);
      setTimeout(() => {
        dragged.current = false;
      }, 0);
    },
  };
  return { grab, controls, dragged, handlers };
}

/** L'emplacement est-il vide (bobine dehors, ou fiche ouverte), et la bobine est-elle en train d'y revenir ? */
function useSlotContent(id: string, hidden: boolean) {
  const phase = useSpoolTrips().find((t) => t.id === id)?.phase;
  const back = phase === 'returning';
  return { back, empty: hidden || (phase !== undefined && !back) };
}

/**
 * Une bobine de l'AMS : se glisse pour changer de place (donc de numéro), un double-clic ouvre la fiche de son profil ; les
 * joues sont toujours gris 474951 et une icône « personne » apparaît au survol quand le profil a été modifié par l'utilisateur ; un
 * « + » apparaît entre elle et la précédente quand on passe entre les deux.
 */
export const AmsSlot: React.FC<AmsSlotProps> = ({
  self,
  prev,
  index,
  layout,
  onOpen,
  onAdd,
  trashRef,
  near,
  onDragState,
  onRemove,
  hidden,
}) => {
  const { entry, profile } = self;
  const { grab, controls, dragged, handlers } = useSlotDrag(entry.id, { trashRef, onDragState, onRemove });
  const { back, empty } = useSlotContent(entry.id, hidden);
  const tip = profile ? bottomTip(materialNameOf(profile), spoolSlotTip(profile)) : {};
  return (
    <Reorder.Item
      as="div"
      value={entry.id}
      className={styles.slot}
      dragListener={false}
      dragControls={controls}
      initial={SLOT_HIDDEN}
      animate={{ width: layout.size, marginLeft: index === 0 ? 0 : layout.gap, opacity: 1 }}
      exit={SLOT_HIDDEN}
      transition={SLOT_TRANSITION}
      whileDrag={near ? { scale: 0.8, zIndex: 5 } : { scale: 1.06, zIndex: 5 }}
      {...handlers}
    >
      <div
        className={clsx(styles.spoolBody, back && styles.returning)}
        data-ams-spool={entry.id}
        style={empty ? { visibility: 'hidden' } : undefined}
        onPointerDown={grab}
        onDoubleClick={(e) => {
          if (!dragged.current) onOpen(entry.id, e.currentTarget.getBoundingClientRect());
        }}
        {...tip}
      >
        <AmsSpoolFace {...self} />
        {profile?.user === true && (
          <span className={styles.person}>
            <User size={12} strokeWidth={2.2} />
          </span>
        )}
      </div>
      <AmsSlotPlus index={index} layout={layout} self={self} prev={prev} onAdd={onAdd} />
    </Reorder.Item>
  );
};
