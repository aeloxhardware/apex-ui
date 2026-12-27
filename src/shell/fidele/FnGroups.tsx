import React from 'react';
import { FnButton, type FnLook } from './FnButton';
import styles from './FnButton.module.scss';

/** Action et choix de l'action, accolés. */
export const Duo: React.FC<{ action: string; choice: string; look: FnLook }> = ({ action, choice, look }) => (
  <span className={styles.duo}>
    <FnButton id={action} text icon={false} look={look} />
    <FnButton id={choice} iconSize={13} look={look} unmarked />
  </span>
);

/** Choix exclusif entre quelques commandes. */
export const Segments: React.FC<{ ids: readonly string[]; label: string }> = ({ ids, label }) => (
  <div className={styles.segments} role="group" aria-label={label}>
    {ids.map((id) => (
      <FnButton key={id} id={id} text icon={false} look="segment" unmarked grow />
    ))}
  </div>
);

export const Separator: React.FC = () => <span className={styles.separator} aria-hidden />;
