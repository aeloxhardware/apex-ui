import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { besidePointer } from '@/utils/besidePointer';
import { createMessageDeck } from '@/utils/messageDeck';
import { SPOOL_TEASES, teaseDurationMs } from '@/utils/spoolTeases';
import tooltip from '../Tooltip.module.scss';
import styles from './SpoolOutLayer.module.scss';

/** Partagé par toutes les sorties : une nouvelle prise continue la liste au lieu de la reprendre du début. */
const nextTease = createMessageDeck(SPOOL_TEASES);

interface SpoolTeaseBubbleProps {
  /** Pointeur qui tient la bobine, et sa position au départ. */
  pointer: { id: number; x: number; y: number };
  /** Taille de la bobine tenue, que la bulle contourne. */
  held: { width: number; height: number };
  /** Faux au-dessus de l'AMS : la bobine y est presque reposée. */
  shown: boolean;
}

/** Infobulle qui suit la souris tant que la bobine est hors de l'AMS, et change de message toutes les 4 secondes (6 pour le plus long). */
export const SpoolTeaseBubble: React.FC<SpoolTeaseBubbleProps> = ({ pointer, held, shown }) => {
  const bubble = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(nextTease);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setText(nextTease()), teaseDurationMs(text));
    return () => clearTimeout(id);
  }, [text]);
  // Une image après le montage, pour que l'apparition s'anime.
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!el) return undefined;
    let at = { x: pointer.x, y: pointer.y };
    const place = () => {
      const size = { width: el.offsetWidth, height: el.offsetHeight };
      const { left, top } = besidePointer(at, size, held, { width: window.innerWidth, height: window.innerHeight });
      const origin = el.parentElement?.getBoundingClientRect();
      el.style.left = `${left - (origin?.left ?? 0)}px`;
      el.style.top = `${top - (origin?.top ?? 0)}px`;
    };
    const follow = (e: PointerEvent) => {
      if (e.pointerId !== pointer.id) return;
      at = { x: e.clientX, y: e.clientY };
      place();
    };
    place();
    // Un message plus long change la taille de la bulle : elle est replacée.
    const resized = new ResizeObserver(place);
    resized.observe(el);
    window.addEventListener('pointermove', follow, true);
    return () => {
      resized.disconnect();
      window.removeEventListener('pointermove', follow, true);
    };
  }, [pointer, held]);
  return (
    <div ref={bubble} className={clsx(tooltip.tooltipBubble, styles.tease, visible && shown && tooltip.visible)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
          {text}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
