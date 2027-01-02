import React from 'react';
import { useHelp } from '@/components/useHelpText';
import styles from './Floating.module.scss';

/** Barre d'aide : nom et rôle de l'élément survolé, sur toute la largeur du bas. */
export const HelpBand: React.FC = () => {
  const { title, desc } = useHelp();
  return (
    <div className={styles.help} data-apex-chrome-panel data-apex-help-band role="status" title={desc}>
      {title && <b>{title}</b>}
      <span>{desc}</span>
    </div>
  );
};
