import React from 'react';
import clsx from 'clsx';
import { FnButton, type FnLook } from './FnButton';
import { SliceIcon } from './SliceIcon';
import styles from './FnButton.module.scss';

/** Action et choix de l'action, accolés. */
export const Duo: React.FC<{ action: string; choice: string; look: FnLook }> = ({ action, choice, look }) => (
  <span className={styles.duo}>
    <FnButton id={action} text art={action === 'a.trancher' && <SliceIcon size={18} />} iconSize={18} look={look} />
    <FnButton id={choice} iconSize={13} look={look} unmarked />
  </span>
);

interface SegmentsProps {
  ids: readonly string[];
  label: string;
  /** Réduit, à côté d'un titre. */
  compact?: boolean;
  /** Un point par choix ; seul le choix courant montre son nom, si la place suffit. */
  dots?: boolean;
}

/** Choix exclusif entre quelques commandes. */
export const Segments: React.FC<SegmentsProps> = ({ ids, label, compact = false, dots = false }) => (
  <div className={clsx(styles.segments, compact && styles.compact, dots && styles.dots)} role="group" aria-label={label}>
    {ids.map((id) => (
      <FnButton
        key={id}
        id={id}
        text
        icon={false}
        art={dots && <span className={styles.dot} aria-hidden />}
        look="segment"
        unmarked
        grow={!compact}
      />
    ))}
  </div>
);

export const Separator: React.FC = () => <span className={styles.separator} aria-hidden />;
