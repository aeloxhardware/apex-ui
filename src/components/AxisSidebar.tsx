import React, { useState, useRef, useEffect, useId } from 'react';
import clsx from 'clsx';
import styles from './AxisSidebar.module.scss';
import { CustomTooltip } from './CustomTooltip';
import { ApexToggle } from './apex-ui';
import { PAN_PERSPECTIVE_EVENT, readPanPerspective, setPanPerspective } from '@/utils/panPerspectivePrefs';
import { hideBottomTip, showBottomTip } from './edit-node/bottomTooltip';
import type { ParsedGCode } from './gcodeLayer';

import { AxisChangeConfirmDialog } from './AxisChangeConfirmDialog';
import { emitApex } from '@/events/apexEvents';
import { TOP_RIGHT_SLOT_ID } from './topRightSlot';
type AxisMode = '3-axes' | '5-axes';

const GOO_MS = 700;

/** Vrai pendant l'animation qui suit un changement de mode (pas au premier rendu). */
function useGooing(mode: AxisMode): boolean {
  const [gooing, setGooing] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    setGooing(true);
    const timer = window.setTimeout(() => setGooing(false), GOO_MS);
    return () => window.clearTimeout(timer);
  }, [mode]);
  return gooing;
}

/** Position de la pastille de chaque mode, plus le décalage vers l'autre bouton (d'où elle se résorbe). */
function measureIndicators(toolbar: HTMLElement, buttons: Map<string, HTMLButtonElement>): Record<AxisMode, React.CSSProperties> {
  const base = toolbar.getBoundingClientRect();
  const out = { '3-axes': {}, '5-axes': {} } as Record<AxisMode, React.CSSProperties>;
  const rects = (['3-axes', '5-axes'] as const).map((m) => [m, buttons.get(m)?.getBoundingClientRect()] as const);
  for (const [mode, r] of rects) {
    const other = rects.find(([m]) => m !== mode)?.[1];
    if (!r) continue;
    out[mode] = {
      width: r.width,
      height: r.height,
      left: r.left - base.left,
      top: r.top - base.top,
      '--dx': `${other ? other.left - r.left : 0}px`,
    } as React.CSSProperties;
  }
  return out;
}

export const AxisSidebar: React.FC = () => {
  const [axisMode, setAxisMode] = useState<AxisMode>('5-axes');
  const axisModeRef = useRef(axisMode);
  axisModeRef.current = axisMode;
  const toolbarRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicatorStyles, setIndicatorStyles] = useState<Record<AxisMode, React.CSSProperties>>({ '3-axes': {}, '5-axes': {} });
  const gooing = useGooing(axisMode);
  const gooId = `axis-goo-${useId().replace(/:/g, '')}`;
  // Perspective (Viewport3D) : bas = désactivée (vue orthographique, l'image glisse, même angle de vue),
  // haut = activée (vue en perspective, la caméra se déplace).
  const [panPerspective, setPanPerspectiveState] = useState(readPanPerspective);
  // Suit aussi les bascules automatiques (Modélisation : désactivée, autres espaces : activée,
  // cf. modelingSpace.ts) ; l'utilisateur garde la main à tout moment.
  useEffect(() => {
    const onChange = (e: Event) => setPanPerspectiveState(!!(e as CustomEvent<{ enabled: boolean }>).detail?.enabled);
    window.addEventListener(PAN_PERSPECTIVE_EVENT, onChange);
    return () => window.removeEventListener(PAN_PERSPECTIVE_EVENT, onChange);
  }, []);
  const togglePanPerspective = () => setPanPerspective(!panPerspective);
  // Infobulle de bas d'écran gérée ici (pas CustomTooltip, qui la remet à son message par défaut
  // au clic) : elle suit l'état de l'interrupteur tant que la souris est dessus.
  const switchTip = {
    title: 'Perspective en translation',
    desc: panPerspective
      ? 'Activée : déplacer la vue (bouton du milieu) déplace la caméra, les objets changent d’angle comme dans la réalité. Cliquer pour la désactiver.'
      : 'Désactivée : vue orthographique, sans perspective. Déplacer la vue (bouton du milieu) fait glisser l’image, la molette change l’échelle vers le curseur, et un plan vu de face ou de côté s’aligne exactement (vu de côté, le plateau n’est qu’un trait). Cliquer pour l’activer.',
  };
  const switchHovered = useRef(false);
  useEffect(() => {
    if (switchHovered.current) showBottomTip(switchTip);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dépendances volontairement limitées : effet à déclenchement ciblé
  }, [panPerspective]);

  // Changement demandé par l'utilisateur : confirmé par une boîte de dialogue (les bascules automatiques n'en passent pas).
  const [pendingMode, setPendingMode] = useState<AxisMode | null>(null);
  const handleSelect = (mode: AxisMode) => {
    if (mode !== axisModeRef.current) setPendingMode(mode);
  };
  const confirmPending = () => {
    if (!pendingMode) return;
    setAxisMode(pendingMode);
    emitApex('apex-axis-changed', { mode: pendingMode });
    setPendingMode(null);
  };

  useEffect(() => {
    // Notify initial state on mount
    emitApex('apex-axis-changed', { mode: '5-axes' });
  }, []);

  // Bascule automatique sur le type de G-code chargé en Prévisualisation : cartésien → 3 axes,
  // polaire Apex → 5 axes.
  useEffect(() => {
    const onGCodeLoaded = (e: Event) => {
      const kind = (e as CustomEvent<{ parsed: ParsedGCode }>).detail?.parsed?.kind;
      if (!kind) return;
      const mode: AxisMode = kind === 'cartesian' ? '3-axes' : '5-axes';
      if (mode === axisModeRef.current) return;
      setAxisMode(mode);
      emitApex('apex-axis-changed', { mode });
    };
    window.addEventListener('apex-gcode-loaded', onGCodeLoaded);
    return () => window.removeEventListener('apex-gcode-loaded', onGCodeLoaded);
  }, []);

  useEffect(() => {
    if (toolbarRef.current) setIndicatorStyles(measureIndicators(toolbarRef.current, buttonRefs.current));
  }, [axisMode]);

  return (
    <div className={styles.container} data-apex-chrome-panel>
      {/* Emplacement du bouton « Découper le plateau » (SliceSidebar, par portail) : il rejoint la rangée, donc le même
          écart (gap) et le même centrage vertical que l'interrupteur et la barre des axes. */}
      <div id={TOP_RIGHT_SLOT_ID} className={styles.slot} />
      <ApexToggle
        glass
        vertical
        className={styles.perspectiveSwitch}
        checked={panPerspective}
        onChange={togglePanPerspective}
        aria-label="Perspective en translation"
        onPointerEnter={() => {
          switchHovered.current = true;
          showBottomTip(switchTip);
        }}
        onPointerLeave={() => {
          switchHovered.current = false;
          hideBottomTip();
        }}
      />
      <div
        ref={toolbarRef}
        className={styles.toolbar}
        data-apex-tooltip="Mode d'impression : 3 axes (cartésien standard) ou 5 axes (tête inclinable et plateau rotatif)."
      >
        <svg className={styles.gooDefs} aria-hidden="true" focusable="false">
          <filter id={gooId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </svg>
        {/* Deux pastilles : celle du mode quitté se résorbe, celle du mode choisi naît ; le filtre « goutte » ne vit que pendant le changement. */}
        <div className={clsx(styles.goo, gooing && styles.gooing)} style={gooing ? { filter: `url(#${gooId})` } : undefined}>
          {(['3-axes', '5-axes'] as const).map((mode) => (
            <div key={mode} className={clsx(styles.activeIndicator, axisMode === mode && styles.indicatorOn)} style={indicatorStyles[mode]} />
          ))}
        </div>

        <CustomTooltip content="Mode 3 Axes" description="Impression 3D cartésienne / delta standard (X, Y, Z).">
          <button
            ref={(el) => { if (el) buttonRefs.current.set('3-axes', el); }}
            className={clsx(styles.button, {
              [styles.active]: axisMode === '3-axes',
            })}
            onClick={() => handleSelect('3-axes')}
          >
            3 AXES
          </button>
        </CustomTooltip>

        <CustomTooltip content="Mode 5 Axes" description="Impression continue 5 axes avec tête inclinable et plateau rotatif (Cinématique avancée).">
          <button
            ref={(el) => { if (el) buttonRefs.current.set('5-axes', el); }}
            className={clsx(styles.button, {
              [styles.active]: axisMode === '5-axes',
            })}
            onClick={() => handleSelect('5-axes')}
          >
            5 AXES
          </button>
        </CustomTooltip>
      </div>
      <AxisChangeConfirmDialog from={axisMode} to={pendingMode} onConfirm={confirmPending} onCancel={() => setPendingMode(null)} />
    </div>
  );
};