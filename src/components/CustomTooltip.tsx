import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import styles from './Tooltip.module.scss';

import { emitApex } from '@/events/apexEvents';
import { shownTooltip, type Availability, type Tip } from '@/utils/availability';

/** Textes d'un élément toujours disponible. */
interface PlainTexts {
  content: string;
  description: string;
  finalTooltip?: undefined;
}

/** Textes : `content` + `description`, ou les trois propriétés de disponibilité (`utils/availability.ts`). */
type Texts = PlainTexts | (Availability & { content?: undefined; description?: undefined });

const textsOf = (texts: Texts): Tip => (texts.finalTooltip ? shownTooltip(texts) : { title: texts.content, desc: texts.description });

interface BaseProps {
  /** Texte de la bulle de souris quand il diffère du titre affiché en bas de l'écran (ex. l'effet du clic). */
  bubble?: string;
  children: React.ReactNode;
  /** Enveloppe en ligne (au fil du texte) au lieu d'un bloc pleine largeur ; la bulle se centre alors sur l'enfant. */
  inline?: boolean;
  /**
   * Infobulle d'un CONTENEUR (barre d'outils) dont les boutons ont la leur : elle ne s'affiche que
   * sur le fond du conteneur, jamais par-dessus un bouton (qui garde son propre texte, dans la
   * bulle comme dans le bandeau du bas).
   */
  container?: boolean;
  /** Style de l'enveloppe, pour un conteneur qui doit remplir son parent (barre d'outils portée). */
  wrapperStyle?: React.CSSProperties;
  /**
   * Où se pose la bulle : sous l'élément, centrée (défaut), ou AU-DESSUS et alignée sur son bord droit (élément collé
   * au bas / à droite de l'écran, où une bulle placée dessous sortirait de la fenêtre), ou AU-DESSUS et alignée sur son bord
   * gauche (élément collé au bas / à gauche de l'écran).
   */
  placement?: 'below' | 'above-end' | 'above-start';
}

type CustomTooltipProps = BaseProps & Texts;

type BubbleCoords = { top: number; left: number; transform: string };

/** Position de la bulle pour `element`, dans le repère de `portalRoot`. */
function bubbleCoords(placement: CustomTooltipProps['placement'], element: HTMLElement, portalRoot: HTMLElement): BubbleCoords {
  const rect = element.getBoundingClientRect();
  // `position: fixed` se repère sur la zone de l'interface quand le bandeau d'avertissement la décale (cf.
  // GpuWarningFrame) : on retranche son origine, sinon l'infobulle apparaît trop bas de la hauteur du bandeau.
  const origin = portalRoot === document.body ? { left: 0, top: 0 } : portalRoot.getBoundingClientRect();
  const above = rect.top - 4 - origin.top;
  if (placement === 'above-end') return { top: above, left: rect.right - origin.left, transform: 'translate(-100%, -100%)' };
  if (placement === 'above-start') return { top: above, left: rect.left - origin.left, transform: 'translateY(-100%)' };
  return { top: rect.bottom + 4 - origin.top, left: rect.left + rect.width / 2 - origin.left, transform: 'translateX(-50%)' };
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({
  bubble,
  children,
  inline = false,
  container = false,
  wrapperStyle,
  placement = 'below',
  ...texts
}) => {
  const { title: content, desc: description } = textsOf(texts);
  const portalRoot = usePortalRoot();
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<BubbleCoords>({ top: 0, left: 0, transform: '' });
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hovered = useRef(false);

  const handleMouseEnter = () => {
    hovered.current = true;
    if (wrapperRef.current) {
      setCoords(bubbleCoords(placement, wrapperRef.current, portalRoot));
    }

    // Une seule minuterie : un second survol sans sortie laisserait la bulle affichée pour de bon.
    clearTimeout(timeoutRef.current ?? undefined);
    timeoutRef.current = setTimeout(() => {
      setVisible(true);
    }, 200);

    emitApex('apex-set-tooltip', { title: content, desc: description });
  };

  // Conteneur : `mouseover` (qui remonte depuis les enfants) plutôt que `mouseenter`, pour distinguer
  // le fond de la barre d'un de ses boutons.
  const handleMouseOver = (e: React.MouseEvent) => {
    const button = (e.target as HTMLElement).closest?.('button');
    if (button && wrapperRef.current?.contains(button)) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setVisible(false);
      return;
    }
    if (visible || timeoutRef.current) {
      emitApex('apex-set-tooltip', { title: content, desc: description });
      return;
    }
    handleMouseEnter();
  };

  const handleMouseLeave = () => {
    hovered.current = false;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setVisible(false);
    emitApex('apex-reset-tooltip');
  };

  // Un clic cache la bulle de souris (elle chevaucherait l'élément que le clic vient de faire apparaître juste en dessous,
  // ex. le panneau de catégorie qui naît sous son bouton) MAIS pas le texte du bandeau du bas : la souris est toujours sur
  // l'élément (décision de l'utilisateur, 2026-12-02). Si le texte de l'élément change à cause du clic, le bandeau suit.
  const handleMouseDown = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setVisible(false);
  };

  useEffect(() => {
    if (hovered.current) emitApex('apex-set-tooltip', { title: content, desc: description });
  }, [content, description]);

  // Un élément qui disparaît sous la souris (clic qui le retire) ne déclenche pas `mouseleave` : on efface son texte.
  useEffect(
    () => () => {
      if (hovered.current) emitApex('apex-reset-tooltip');
    },
    [],
  );

  return (
    <div
      ref={wrapperRef}
      onMouseEnter={container ? undefined : handleMouseEnter}
      onMouseOver={container ? handleMouseOver : undefined}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      style={inline ? { width: 'auto', ...wrapperStyle } : wrapperStyle}
      className={`${styles.tooltipWrapper} ${inline ? 'inline-flex' : 'w-full flex'}`}
    >
      {children}
      {visible &&
        createPortal(
          <div
            className={`${styles.tooltipBubble} ${styles.visible}`}
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              transform: coords.transform,
            }}
          >
            {bubble ?? content}
          </div>,
          portalRoot,
        )}
    </div>
  );
};
