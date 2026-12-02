import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ApexDialogBackdrop } from '@/components/apex-ui';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import { onApex } from '@/events/apexEvents';
import styles from './AmsOverlays.module.scss';

/**
 * Calque flouté qui recouvre toute l'interface (y compris le bandeau d'aide du bas, d'où le rappel du texte de bas
 * d'écran en bas du calque). Un clic dessus, hors de son contenu, ou Échap (si `active`) le ferme. `level` 2 passe
 * au-dessus d'un premier calque (la fiche technique ouverte depuis le panneau de tous les filaments).
 */
export const AmsBackdrop: React.FC<{
  onClose: () => void;
  active?: boolean;
  level?: 1 | 2;
  /** Le calque s'estompe (fermeture en cours : la bobine regagne l'AMS). */
  fading?: boolean;
  children: React.ReactNode;
}> = ({ onClose, active = true, level = 1, fading = false, children }) => {
  const portalRoot = usePortalRoot();
  const [tip, setTip] = useState('');
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const offSet = onApex('apex-set-tooltip', (t) => setTip(t.desc));
    const offReset = onApex('apex-reset-tooltip', () => setTip(''));
    return () => {
      window.removeEventListener('keydown', onKey);
      offSet();
      offReset();
    };
  }, [active, onClose]);

  const echo = active && tip && <div className={styles.tipEcho}>{tip}</div>;
  const dismiss = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };
  // Fiche (niveau 2) : fond standard des boîtes de dialogue (flou global léger puis flou propre à la fenêtre, sans voile de couleur).
  if (level === 2) {
    return (
      <ApexDialogBackdrop open={!fading}>
        <div className={styles.dialogFill} onMouseDown={dismiss}>
          {children}
          {echo}
        </div>
      </ApexDialogBackdrop>
    );
  }
  return createPortal(
    <motion.div
      className={styles.backdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onMouseDown={dismiss}
    >
      {children}
      {echo}
    </motion.div>,
    portalRoot,
  );
};
