import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { onApex } from '@/events/apexEvents';
import { burstPoint } from '@/utils/spoolToss';
import { AmsSpoolFace, type GhostSpool } from './AmsSpoolFace';
import { SpoolTeaseBubble } from './SpoolTeaseBubble';
import { useFilamentIndex } from './amsSamples';
import type { AmsEntry } from './amsSpoolsState';
import { amsOrder, useAmsEntries } from './amsStore';
import { endExplosions, forgetInterface, playSpoolExplosion } from './spoolExplosion';
import { applyPose, carrySpool, dockSpool, holdSpool, poseIn, throwSpool, type SpoolPose } from './spoolMotions';
import { bringSpoolBack, clearSpoolTrips, getSpoolTrips, takeSpoolOut, updateSpoolTrip, useSpoolTrips, type SpoolTrip } from './spoolTrips';
import styles from './SpoolOutLayer.module.scss';

/** Taille du matériau écrit sur une bobine dont on ne sait plus rien (px). */
const LABEL_PX = 12;
const AFTER_FALL_MS = 550;

/** Copie de la bobine, au-dessus de l'interface : tenue, lancée ou regagnant sa place, selon l'étape de `trip`. */
const OutSpool: React.FC<{ trip: SpoolTrip; self: GhostSpool }> = ({ trip, self }) => {
  const box = useRef<HTMLDivElement>(null);
  const pose = useRef<SpoolPose>(poseIn(trip));
  const { phase, size } = trip;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    applyPose(el, pose.current, size);
    if (phase === 'held') return holdSpool(el, pose.current, trip);
    if (phase === 'carried') return carrySpool(el, pose.current, trip);
    if (phase === 'docking') return dockSpool(el, pose.current, trip);
    const { entry, profile } = self;
    return throwSpool(el, pose.current, trip, { color: entry.color, finish: profile?.finish ?? null, label: profile?.type ?? '' });
    // Chaque étape part de l'état qu'elle trouve et mène son mouvement seule : les changements en cours de route ne la relancent pas.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reason: un seul mouvement par étape
  }, [phase]);
  const vars = { ...size, '--ams-label': `${trip.labelPx}px` } as React.CSSProperties;
  return (
    <div ref={box} className={clsx(styles.spool, phase === 'carried' && styles.carried)} style={vars}>
      <AmsSpoolFace {...self} />
    </div>
  );
};

/** Changement d'espace ou de projet : les bobines rentrent, l'aspiration s'arrête et la fumée s'efface. */
function stopAll() {
  clearSpoolTrips();
  endExplosions();
}

/** Nouvelles de la vue 3D, et retour immédiat de toutes les bobines quand l'espace ou le projet change. */
function useTripEvents(entries: readonly AmsEntry[]) {
  const colors = useRef(new Map<string, string>());
  useEffect(() => {
    colors.current = new Map(entries.map((e) => [e.id, e.color]));
  }, [entries]);
  useEffect(() => {
    const offs = [
      onApex('apex-spool-grab', ({ id, pointerId, x, y, box, size }) => {
        const labelPx = getSpoolTrips().find((t) => t.id === id)?.labelPx ?? LABEL_PX;
        takeSpoolOut({ id, box, size, labelPx, pointer: { id: pointerId, x, y }, home: amsOrder() });
      }),
      onApex('apex-spool-lift', ({ id, box }) => updateSpoolTrip(id, { phase: 'carried', box })),
      onApex('apex-spool-gone', ({ id, fell }) => {
        const height = getSpoolTrips().find((t) => t.id === id)?.size.height;
        const color = colors.current.get(id);
        const at = fell && burstPoint(fell, { width: window.innerWidth, height: window.innerHeight });
        const lead = at && color && height !== undefined ? playSpoolExplosion(at, { color, height }) : 0;
        bringSpoolBack(id, fell ? AFTER_FALL_MS + lead : 0);
      }),
      onApex('apex-space-changed', stopAll),
      onApex('apex-new-project', stopAll),
    ];
    return () => offs.forEach((off) => off());
  }, []);
}

let stage: HTMLElement | null = null;

/** Conteneur posé à côté de `body` : l'explosion filme `body` (ADR 0015) et la bobine n'y doit pas figurer. */
function getStage(): HTMLElement {
  stage ??= document.documentElement.appendChild(document.createElement('div'));
  return stage;
}

const DRAWN: readonly SpoolTrip['phase'][] = ['held', 'thrown', 'carried', 'docking'];

/**
 * Bobines sorties de l'AMS (ADR 0011). Monté une seule fois, hors des thèmes : une bobine en main ou en vol survit à un
 * changement d'interface. Le parcours de chacune est dans `spoolTrips.ts`, ses mouvements dans `spoolMotions.ts`.
 */
export const SpoolOutLayer: React.FC = () => {
  const trips = useSpoolTrips();
  const entries = useAmsEntries();
  const profiles = useFilamentIndex();
  useTripEvents(entries);
  // Portée par l'Assistant, elle ne va pas exploser : inutile de filmer la fenêtre.
  const mayBurst = trips.some(({ phase }) => phase !== 'carried');
  useEffect(() => {
    if (!mayBurst) forgetInterface();
  }, [mayBurst]);
  const shown = trips.flatMap((trip) => {
    const entry = DRAWN.includes(trip.phase) ? entries.find((e) => e.id === trip.id) : undefined;
    return entry ? [{ trip, self: { entry, profile: profiles.get(entry.key) } }] : [];
  });
  if (shown.length === 0) return null;
  const held = shown.find(({ trip }) => trip.phase === 'held')?.trip;
  return createPortal(
    <div className={clsx(styles.layer, held && styles.holding)} data-apex-spool-out="">
      {shown.map(({ trip, self }) => (
        <OutSpool key={trip.id} trip={trip} self={self} />
      ))}
      {held && <SpoolTeaseBubble key={held.id} pointer={held.pointer} held={held.size} shown={held.over === 'out'} />}
    </div>,
    getStage(),
  );
};
