import React, { useEffect, useMemo, useRef, useState } from 'react';
import type * as BABYLON from 'babylonjs';
import clsx from 'clsx';
import { emitApex } from '@/events/apexEvents';
import { usePlateLook, type FlatPlateLook, type PlateKey } from '@/utils/plateLook';
import { insidePolygon, keyBand, plateKeyShape, type KeyBand, type KeySide, type Point } from './plateGeometry';
import { usePlateRound } from '@/utils/plateRoundPrefs';
import { plateFrame, svgPath, type ProjectionFrame } from './plateProjection';
import { PlateMarks } from './PlateMarks';
import { PLATE_SIZE } from './plateDims';
import styles from './PlateLayer.module.scss';
import { showsUnavailable, shownTooltip } from '@/utils/availability';

interface PlateLayerProps {
  sceneRef: React.RefObject<BABYLON.Scene | null>;
  selectedMeshesRef: React.RefObject<Set<BABYLON.AbstractMesh>>;
  /** Hauteur monde de la surface du plateau. */
  plateY: number;
  hidden: boolean;
}

interface Target {
  onTop?: boolean;
  id: string;
  label: string;
  help: string;
  run?: (() => void) | undefined;
}

const CLICK_PX = 5;
const SHORT_BELOW_PX_PER_MM = 2.6;
const TAG_GAP = 6;

const keyTarget = ({ id, label, help, run }: PlateKey): Target => ({
  id,
  label,
  help: shownTooltip({ finalTooltip: { title: label, desc: help }, unavailable: !run }).desc,
  run,
});

/** Cibles à l'écran, relues à chaque mouvement de caméra : contour de chaque touche et de chaque étiquette. */
type Areas = Map<string, Point[]>;

function placeKeys(root: SVGSVGElement, look: FlatPlateLook, plateY: number, frame: ProjectionFrame, areas: Areas, round: boolean) {
  const place = (keys: PlateKey[], side: KeySide, band: KeyBand = keyBand(side, round)) =>
    keys.forEach((key, index) => {
      const node = root.querySelector<SVGGElement>(`[data-plate-key="${key.id}"]`);
      const { outline, center } = plateKeyShape(PLATE_SIZE, side, index, keys.length, band);
      const points = outline.map(([x, y]) => frame.project(x, plateY, y));
      const c = frame.project(center[0], plateY, center[1]);
      const visible = points.every((p) => p !== null) && c !== null;
      if (node) node.style.display = visible ? '' : 'none';
      if (!node || !visible) return;
      node.children[0]?.setAttribute('d', svgPath(points, true));
      node.children[1]?.setAttribute('transform', `translate(${c[0].toFixed(1)} ${c[1].toFixed(1)})`);
      areas.set(key.id, points);
    });
  place(look.front, 'front');
  place(look.side, 'side');
  look.arcs?.forEach((arc) => place(arc.keys, arc.side, { ...arc, round }));
}

function placeTags(root: SVGSVGElement, plateY: number, frame: ProjectionFrame, areas: Areas) {
  const corner = frame.project(-PLATE_SIZE.width / 2, plateY, PLATE_SIZE.depth / 2 + 6);
  if (!corner) return;
  let x = corner[0] - 6;
  const y = corner[1] - 17;
  root.querySelectorAll<SVGGElement>('[data-plate-tag]').forEach((node) => {
    const width = Number(node.dataset.width);
    node.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    areas.set(node.dataset.plateTag ?? '', [
      [x, y],
      [x + width, y],
      [x + width, y + 22],
      [x, y + 22],
    ]);
    x += width + TAG_GAP - 2;
  });
}

/** Largeur d'un pixel par mm au centre du plateau : décide des noms courts. */
function pxPerMm(frame: ProjectionFrame, plateY: number): number {
  const a = frame.project(-1, plateY, 0);
  const b = frame.project(1, plateY, 0);
  return a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 : 0;
}

/** Suit la caméra : replace touches et étiquettes seulement quand l'image du plateau change. */
function useFollowCamera({ sceneRef, plateY, hidden }: PlateLayerProps, look: FlatPlateLook | null) {
  const rootRef = useRef<SVGSVGElement>(null);
  const tagsRef = useRef<SVGSVGElement>(null);
  const areasRef = useRef<Areas>(new Map());
  const [short, setShort] = useState(false);
  const [above, setAbove] = useState(true);
  const active = look !== null && !hidden;
  const round = usePlateRound();
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !look || !active) return undefined;
    let last = '';
    const observer = scene.onAfterRenderObservable.add(() => {
      const root = rootRef.current;
      const tags = tagsRef.current;
      if (!root || !tags) return;
      const frame = plateFrame(scene);
      if (frame.key === last) return;
      last = frame.key;
      setAbove((scene.activeCamera?.globalPosition.y ?? 0) >= plateY);
      setShort(pxPerMm(frame, plateY) < SHORT_BELOW_PX_PER_MM);
      const areas: Areas = new Map();
      placeKeys(root, look, plateY, frame, areas, round);
      placeTags(tags, plateY, frame, areas);
      root.dataset.placed = '';
      tags.dataset.placed = '';
      areasRef.current = areas;
    });
    return () => {
      scene.onAfterRenderObservable.remove(observer);
    };
  }, [sceneRef, look, active, plateY, round]);
  return { rootRef, tagsRef, areasRef, short, shown: active && above };
}

/**
 * Souris sur les touches : elles sont dessinées SOUS le canevas (les modèles passent devant), donc c'est ici qu'on
 * regarde ce qui se trouve sous le pointeur.
 */
function useKeyPointer(sceneRef: PlateLayerProps['sceneRef'], areasRef: React.RefObject<Areas>, targets: Target[], shown: boolean) {
  const [hovered, setHovered] = useState<string | null>(null);
  useEffect(() => {
    const scene = sceneRef.current;
    const canvas = scene?.getEngine().getRenderingCanvas();
    if (!scene || !canvas || !shown) return undefined;
    let over: string | null = null;
    let down: { id: string; x: number; y: number } | null = null;

    const targetAt = (event: PointerEvent): string | null => {
      const rect = canvas.getBoundingClientRect();
      const point: Point = [event.clientX - rect.left, event.clientY - rect.top];
      const hit = [...areasRef.current].find(([, area]) => insidePolygon(point, area));
      if (!hit) return null;
      // Les étiquettes sont au premier plan : rien ne les recouvre, contrairement aux touches.
      const covered = !targets.some((t) => t.id === hit[0] && t.onTop) && scene.pick(point[0], point[1])?.hit;
      return covered ? null : hit[0];
    };
    const hover = (id: string | null) => {
      if (id === over) return;
      over = id;
      setHovered(id);
      canvas.toggleAttribute('data-apex-plate-action-hover', id !== null);
      const target = targets.find((t) => t.id === id);
      if (target) emitApex('apex-set-tooltip', { title: target.label, desc: target.help });
      else emitApex('apex-reset-tooltip');
    };
    const onMove = (event: PointerEvent) => hover(event.buttons === 0 ? targetAt(event) : null);
    const onLeave = () => hover(null);
    // En capture, avant la vue 3D : un appui sur une touche n'ouvre pas de cadre de sélection.
    const onDown = (event: PointerEvent) => {
      const id = event.button === 0 && event.target === canvas ? targetAt(event) : null;
      down = id ? { id, x: event.clientX, y: event.clientY } : null;
      if (id) event.stopPropagation();
    };
    const onUp = (event: PointerEvent) => {
      const start = down;
      down = null;
      if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK_PX) return;
      targets.find((t) => t.id === start.id)?.run?.();
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointerup', onUp, true);
    return () => {
      hover(null);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointerup', onUp, true);
    };
  }, [sceneRef, areasRef, targets, shown]);
  return hovered;
}

const KeyShape: React.FC<{ item: PlateKey; text: string | null; hovered: boolean }> = ({ item, text, hovered }) => {
  const Icon = item.icon;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={item.label}
      aria-disabled={!item.run}
      data-plate-key={item.id}
      aria-pressed={item.active}
      className={clsx(
        styles.key,
        hovered && styles.hovered,
        showsUnavailable(!item.run) && styles.unavailable,
        item.active && styles.active,
      )}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        item.run?.();
      }}
    >
      <path className={styles.face} />
      <g>
        {item.art ? (
          <g transform={`translate(-12 ${text === null ? -12 : -23})`}>{item.art}</g>
        ) : (
          <Icon size={18} x={-9} y={text === null ? -9 : -19} />
        )}
        {text !== null && (
          <text y={14} textAnchor="middle">
            {text}
          </text>
        )}
        {!item.run && text === null && <circle cx={12} cy={10} r={2} className={styles.soon} />}
      </g>
    </g>
  );
};

/** Hachures grises des touches pas encore branchées (le SVG ignore `data-apex-soon`, qui est du CSS de boîte). */
const SoonHatch: React.FC = () => (
  <defs>
    <pattern id="apex-plate-soon" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={7} height={7} fill="#1d212a" />
      <rect width={3} height={7} fill="#4c4f57" />
    </pattern>
  </defs>
);

const FlatLayer: React.FC<PlateLayerProps & { look: FlatPlateLook }> = ({ look, ...props }) => {
  const { rootRef, tagsRef, areasRef, short, shown } = useFollowCamera(props, look);
  const targets = useMemo(
    () => [
      ...[...look.front, ...look.side, ...(look.arcs ?? []).flatMap((arc) => arc.keys)].map(keyTarget),
      ...look.tags.map((tag) => ({ ...tag, onTop: true })),
    ],
    [look],
  );
  const hovered = useKeyPointer(props.sceneRef, areasRef, targets, shown);
  return (
    <>
      <svg ref={rootRef} className={styles.layer} style={{ visibility: shown ? undefined : 'hidden' }} aria-label="Touches du plateau">
        <SoonHatch />
        {look.front.map((key) => (
          <KeyShape key={key.id} item={key} text={short ? (key.short ?? key.label) : key.label} hovered={hovered === key.id} />
        ))}
        {look.side.map((key) => (
          <KeyShape key={key.id} item={key} text={null} hovered={hovered === key.id} />
        ))}
        {look.arcs?.flatMap((arc) => arc.keys.map((key) => <KeyShape key={key.id} item={key} text={null} hovered={hovered === key.id} />))}
      </svg>
      {/* Étiquettes au-dessus du canevas : le plateau ne les recouvre jamais. */}
      <svg ref={tagsRef} className={styles.tags} style={{ visibility: shown ? undefined : 'hidden' }} aria-hidden="true">
        {look.tags.map(({ id, label }) => {
          const width = Math.round(label.length * 6.4 + 13);
          return (
            <g key={id} data-plate-tag={id} data-width={width} className={styles.tag}>
              <rect width={width} height={22} rx={6} />
              <text x={width / 2} y={15} textAnchor="middle">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <PlateMarks sceneRef={props.sceneRef} selectedMeshesRef={props.selectedMeshesRef} plateY={props.plateY} hidden={props.hidden} />
    </>
  );
};

/** Touches, étiquettes et repères autour du plateau à la forme du profil. Rien avec le disque de verre. */
export const PlateLayer: React.FC<PlateLayerProps> = (props) => {
  const look = usePlateLook();
  return look.kind === 'flat' ? <FlatLayer {...props} look={look} /> : null;
};
