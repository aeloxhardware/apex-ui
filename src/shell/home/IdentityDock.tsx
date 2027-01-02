import React from 'react';
import clsx from 'clsx';
import { ApexLogo } from '@/components/ApexLogo';
import { APP_TAGLINE } from '@/utils/devModePrefs';
import { HomeButton } from './HomeButton';
import styles from './IdentityDock.module.scss';
import { TextLink } from './TextLink';

const AELOX_URL = 'https://aeloxhardware.com';

interface IdentityDockProps {
  className?: string | undefined;
  /** Emplacement du logo : l'intro s'y réduit. Caché tant qu'elle n'est pas finie. */
  logoRef: React.RefObject<HTMLDivElement | null>;
  logoHidden: boolean;
  touch: boolean;
  onShortcuts: () => void;
  onLicense: () => void;
}

const HomePromise: React.FC<Pick<IdentityDockProps, 'touch' | 'onLicense'>> = ({ touch, onLicense }) => (
  <p className={styles.text}>
    Ce logiciel, ainsi que toutes ses versions, y compris les versions futures, sont{' '}
    <strong>
      <em>et resteront</em>
    </strong>{' '}
    gratuits et open-source, pour tout le monde et pour toujours, même pour <strong>vous</strong>, que vous soyez particulier, professionnel
    ou entreprise, comme le stipule la licence{' '}
    <TextLink touch={touch} tip={['Licence AGPL3', 'Affiche le texte complet de la licence.']} onClick={onLicense}>
      AGPL3
    </TextLink>{' '}
    sous laquelle est enregistré ce logiciel ainsi que son code. Sachez que cette promesse est verrouillée dans les statuts initiaux d&apos;
    <TextLink touch={touch} tip={['Aelox Hardware', "Ouvre le site de l'entreprise dans le navigateur."]} href={AELOX_URL}>
      Aelox Hardware
    </TextLink>
    , l&apos;entreprise responsable du développement de ce logiciel, et ne pourra donc pas être modifiée.
  </p>
);

/** Panneau de gauche de l'Accueil : qui est Apex, et sa promesse. */
export const IdentityDock: React.FC<IdentityDockProps> = ({ className, logoRef, logoHidden, touch, onShortcuts, onLicense }) => (
  <section className={clsx(styles.dock, className)} aria-label="Apex Studio" data-apex-chrome-panel>
    <div className={styles.section}>
      <div className={styles.identity}>
        <div ref={logoRef} className={styles.logo} style={{ visibility: logoHidden ? 'hidden' : 'visible' }}>
          <ApexLogo className={styles.logoSvg} />
        </div>
        <div className={styles.names}>
          <h2 className={styles.title}>Apex Studio</h2>
          <p className={styles.by}>Aelox Hardware</p>
        </div>
        <HomeButton
          name="Raccourcis"
          help="Ouvre la liste de tous les raccourcis clavier d'Apex Studio."
          touch={touch}
          onClick={onShortcuts}
        />
      </div>
      <p className={styles.text}>{APP_TAGLINE}</p>
    </div>
    <div className={styles.section}>
      <HomePromise touch={touch} onLicense={onLicense} />
    </div>
  </section>
);
