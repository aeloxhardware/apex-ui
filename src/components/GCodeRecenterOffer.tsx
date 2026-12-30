// « Pièce hors du plateau » : boîte au centre sur fond flouté ; « Peut-être plus tard » la fait glisser en bas à droite
// de la vue 3D, le flou se résorbe et il ne reste que le titre et « Recentrer ».
import React, { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { recenterOfferStore, type RecenterOffer } from '@/utils/recenterOffer';
import styles from './GCodeRecenterOffer.module.scss';

const GLIDE = { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const };
const FADE = { duration: 0.2 };

/** Tant que la boîte est au centre, elle retient les raccourcis de l'application ; Échap la range. */
function useHeldKeys(held: boolean) {
  useEffect(() => {
    if (!held) return undefined;
    const holdKeys = (event: KeyboardEvent) => {
      event.stopPropagation();
      if (event.key === 'Escape') recenterOfferStore.dock();
    };
    window.addEventListener('keydown', holdKeys, true);
    return () => window.removeEventListener('keydown', holdKeys, true);
  }, [held]);
}

const Later: React.FC = () => (
  <motion.div key="later" exit={{ opacity: 0 }} transition={FADE}>
    <CustomTooltip inline content="Peut-être plus tard" description="Range la proposition en bas à droite de la vue.">
      <ApexButton variant="field" onClick={recenterOfferStore.dock}>
        Peut-être plus tard
      </ApexButton>
    </CustomTooltip>
  </motion.div>
);

const Card: React.FC<{ offer: RecenterOffer }> = ({ offer }) => (
  <motion.div
    layout
    transition={GLIDE}
    className={clsx(styles.card, offer.docked && styles.docked)}
    style={{ borderRadius: 14 }}
    data-apex-tooltip="Des trajectoires sortent du plateau : « Recentrer » déplace l'impression et son G-code."
  >
    <motion.h2 layout="position" transition={GLIDE} id="apex-recenter-title" className={styles.title}>
      Pièce hors du plateau
    </motion.h2>
    <AnimatePresence initial={false} mode="popLayout">
      {!offer.docked && (
        <motion.p key="message" className={styles.message} exit={{ opacity: 0 }} transition={FADE}>
          {offer.message}
        </motion.p>
      )}
    </AnimatePresence>
    <motion.div layout="position" transition={GLIDE} className={styles.actions}>
      <AnimatePresence initial={false} mode="popLayout">
        {!offer.docked && <Later />}
      </AnimatePresence>
      <CustomTooltip inline content="Recentrer" description={`${offer.message} Ctrl+Z annule.`}>
        <ApexButton variant="accent" autoFocus={!offer.docked} onClick={offer.accept}>
          Recentrer
        </ApexButton>
      </CustomTooltip>
    </motion.div>
  </motion.div>
);

export const GCodeRecenterOffer: React.FC = () => {
  const offer = useSyncExternalStore(recenterOfferStore.subscribe, recenterOfferStore.get);
  useHeldKeys(!!offer && !offer.docked);
  if (!offer) return null;
  return createPortal(
    <MotionConfig reducedMotion="user">
      <div
        className={clsx(styles.layer, offer.docked && styles.layerDocked)}
        role={offer.docked ? 'group' : 'dialog'}
        aria-modal={!offer.docked}
        aria-labelledby="apex-recenter-title"
      >
        <div className={styles.blur} />
        <Card offer={offer} />
      </div>
    </MotionConfig>,
    document.body,
  );
};
