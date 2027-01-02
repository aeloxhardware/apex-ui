import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { LOGO_ASPECT } from '@/utils/apexLogoAnimation';
import { AnimatedApexLogo } from './ApexLogo';
import { usePortalRoot } from './GpuWarningFrame';
import { useIntroReady } from '@/hooks/useIntroReady';
import { markHomeIntroPlayed } from '@/utils/homeIntro';
import styles from './HomeLogoIntro.module.scss';

const BIG_WIDTH = 300;
const PAUSE_MS = 300;
const SHRINK_S = 0.7;

interface HomeLogoIntroProps {
  /** Emplacement final du logo (dans le panneau d'identité). */
  slotRef: React.RefObject<HTMLElement | null>;
  /** Appelé au début du vol vers l'emplacement : les panneaux apparaissent pendant que le logo se déplace. */
  onFlightStart: () => void;
  onDone: () => void;
}

/** Gros logo seul au centre de l'écran, qui joue son animation puis se réduit jusqu'à son emplacement. */
export const HomeLogoIntro: React.FC<HomeLogoIntroProps> = ({ slotRef, onFlightStart, onDone }) => {
  // Pendant l'intro, les barres d'outils sont masquées (règle `html[data-home-intro]` dans globals.css).
  useEffect(() => {
    document.documentElement.dataset.homeIntro = '';
    return () => {
      delete document.documentElement.dataset.homeIntro;
    };
  }, []);
  const ready = useIntroReady();
  // Repère des éléments fixes : la zone de l'interface, sous la barre de titre de l'application de bureau.
  const frame = usePortalRoot().getBoundingClientRect();
  const [target, setTarget] = useState<DOMRect | null>(null);
  const onEnd = useCallback(() => {
    window.setTimeout(() => {
      setTarget(slotRef.current?.getBoundingClientRect() ?? new DOMRect(0, 0, 0, 0));
      onFlightStart();
    }, PAUSE_MS);
  }, [slotRef, onFlightStart]);
  const big = {
    left: window.innerWidth / 2 - BIG_WIDTH / 2,
    top: window.innerHeight / 2 - BIG_WIDTH / LOGO_ASPECT / 2,
    width: BIG_WIDTH,
    height: BIG_WIDTH / LOGO_ASPECT,
  };
  const end =
    target && target.width > 0
      ? { left: target.left - frame.left, top: target.top - frame.top, width: target.width, height: target.height }
      : big;
  return (
    <motion.div
      className={styles.logo}
      initial={big}
      animate={target ? end : big}
      transition={{ duration: SHRINK_S, ease: [0.65, 0, 0.35, 1] }}
      onAnimationComplete={() => {
        if (!target) return;
        markHomeIntroPlayed();
        onDone();
      }}
    >
      {ready && <AnimatedApexLogo className={clsx(styles.svg, target && styles.landing)} onEnd={onEnd} />}
    </motion.div>
  );
};
