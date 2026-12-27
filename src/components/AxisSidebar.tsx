import React, { useState, useRef, useEffect, useId } from 'react';
import clsx from 'clsx';
import styles from './AxisSidebar.module.scss';
import { CustomTooltip } from './CustomTooltip';
import { ApexToggle } from './apex-ui';
import { hideBottomTip, showBottomTip } from './edit-node/bottomTooltip';
import { AxisChangeConfirmDialog } from './AxisChangeConfirmDialog';
import { useAxisMode, type AxisMode } from './useAxisMode';
import { usePanPerspective } from './usePanPerspective';
import { TOP_RIGHT_SLOT_ID } from './topRightSlot';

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
  const { axisMode, pendingMode, select, confirmPending, cancelPending } = useAxisMode();
  const { panPerspective, togglePanPerspective, tip: switchTip } = usePanPerspective();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicatorStyles, setIndicatorStyles] = useState<Record<AxisMode, React.CSSProperties>>({ '3-axes': {}, '5-axes': {} });
  const gooing = useGooing(axisMode);
  const gooId = `axis-goo-${useId().replace(/:/g, '')}`;
  // Infobulle de bas d'écran gérée ici (pas CustomTooltip, qui la remet à son message par défaut
  // au clic) : elle suit l'état de l'interrupteur tant que la souris est dessus.
  const switchHovered = useRef(false);
  useEffect(() => {
    if (switchHovered.current) showBottomTip(switchTip);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dépendances volontairement limitées : effet à déclenchement ciblé
  }, [panPerspective]);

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
            onClick={() => select('3-axes')}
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
            onClick={() => select('5-axes')}
          >
            5 AXES
          </button>
        </CustomTooltip>
      </div>
      <AxisChangeConfirmDialog from={axisMode} to={pendingMode} onConfirm={confirmPending} onCancel={cancelPending} />
    </div>
  );
};