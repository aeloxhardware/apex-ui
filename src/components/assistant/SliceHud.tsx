import React, { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, type Variants } from 'framer-motion';
import { ApexButton } from '@/components/apex-ui';
import { emitApex } from '@/events/apexEvents';
import { TriangleAlert } from '@/lib/icons';
import { segmentsUnderThreshold, sliceHudSummary, type SliceHudWarning, type SliceStep } from '@/utils/assistantSlice';
import { SLICE_HUD_TIPS } from '@/utils/assistantTooltips';
import { CustomTooltip } from '../CustomTooltip';
import styles from './SliceHud.module.scss';

/** Hauteur dont la fenêtre de l'Assistant s'agrandit pour porter l'avertissement, px. */
export const SLICE_EXTENSION_HEIGHT = 122;

const SEGMENTS = 44;
const EASE = [0.16, 1, 0.3, 1] as const;

/** Les lignes arrivent l'une après l'autre, une fois le verre déployé. */
const BODY: Variants = { hidden: {}, shown: { transition: { delayChildren: 0.2, staggerChildren: 0.08 } } };
const LINE: Variants = {
  hidden: { opacity: 0, y: 8, filter: 'blur(6px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: EASE } },
};

const answer = (step: SliceStep) => emitApex('apex-assistant-slice', { step, reply: () => {} });

/** Compte de 0 à `target` pendant le déploiement. */
function useCountUp(target: number): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const controls = animate(0, target, { delay: 0.4, duration: 0.9, ease: EASE, onUpdate: setValue });
    return () => controls.stop();
  }, [target]);
  return Math.round(value);
}

/** Facettes du plateau contre le seuil : les segments au-delà du seuil s'allument en ambre. */
const Gauge: React.FC<{ under: number }> = ({ under }) => (
  <motion.div variants={LINE} className={styles.gauge} aria-hidden="true">
    {Array.from({ length: SEGMENTS }, (_, i) => (
      <span key={i} data-over={i >= under} style={{ '--i': i } as React.CSSProperties} />
    ))}
  </motion.div>
);

const Answer: React.FC<{ step: 'confirm' | 'cancel'; label: string }> = ({ step, label }) => (
  <CustomTooltip inline placement="above-start" content={SLICE_HUD_TIPS[step].title} description={SLICE_HUD_TIPS[step].desc}>
    <ApexButton size="md" variant={step === 'confirm' ? 'accent' : 'field'} onClick={() => answer(step)}>
      {label}
    </ApexButton>
  </CustomTooltip>
);

const Card: React.FC<{ warning: SliceHudWarning }> = ({ warning }) => {
  const count = useCountUp(warning.triangles);
  const { title, facts } = sliceHudSummary({ ...warning, triangles: count });
  return (
    <motion.div
      className={styles.body}
      variants={BODY}
      initial="hidden"
      animate="shown"
      role="alertdialog"
      aria-label={title}
      data-apex-tooltip={SLICE_HUD_TIPS.panel.desc}
    >
      <motion.div variants={LINE} className={styles.head}>
        <span className={styles.ring}>
          <TriangleAlert size={14} />
        </span>
        <span className={styles.title}>{title}</span>
        <span className={styles.facts}>{facts}</span>
      </motion.div>
      <Gauge under={segmentsUnderThreshold(warning.triangles, warning.threshold, SEGMENTS)} />
      <motion.div variants={LINE} className={styles.foot}>
        <span className={styles.question}>Tranchage lent possible. Continuer ?</span>
        <Answer step="cancel" label="Annuler" />
        <Answer step="confirm" label="Lancer" />
      </motion.div>
    </motion.div>
  );
};

/**
 * L'avertissement de découpe, quand c'est l'Assistant qui a lancé la demande : une case de plus en haut de sa fenêtre,
 * qui s'ouvre avec elle.
 */
export const SliceHud: React.FC<{ warning: SliceHudWarning | null }> = ({ warning }) => (
  <AnimatePresence initial={false}>
    {warning && (
      <motion.div
        className={styles.extension}
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: SLICE_EXTENSION_HEIGHT - 6, opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <Card warning={warning} />
        <span className={styles.beam} aria-hidden="true" />
      </motion.div>
    )}
  </AnimatePresence>
);
