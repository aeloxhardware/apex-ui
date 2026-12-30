import React, { useCallback, useRef, useState } from 'react';
import { HomeBackground } from '@/components/HomeBackground';
import { HomeLogoIntro } from '@/components/HomeLogoIntro';
import { ShortcutsPage } from '@/components/ShortcutsPage';
import type { RecentProjects } from '@/components/useRecentProjects';
import { emitApex } from '@/events/apexEvents';
import { homeIntroSkipped } from '@/utils/homeIntro';
import pages from '../fidele/Pages.module.scss';
import type { ShellInsets } from '../useShellInsets';
import { CreditsSheet } from './CreditsSheet';
import { backgroundShift, creditsLayout } from './homeModel';
import styles from './HomeSpace.module.scss';
import { IdentityDock } from './IdentityDock';
import { LicenseDialog } from './LicenseDialog';
import { ProjectBand } from './ProjectBand';
import { ProjectMenu } from './ProjectMenu';
import { ProjectStage } from './ProjectStage';
import { useHomeProjects } from './useHomeProjects';

/** Première image du fond affichée : l'écran de démarrage peut s'effacer (main.tsx). */
const notifyHomeReady = () => emitApex('apex-home-ready');

type IntroPhase = 'waiting' | 'flying' | 'done';

export interface HomeSpaceProps {
  recent: RecentProjects;
  /** Place prise par les rangées du haut, le panneau de gauche, et la bande du bas avec la barre d'aide. */
  place: ShellInsets;
  viewWidth: number;
  band: { folded: boolean; toggle: () => void };
  /** Thème pensé pour le doigt : cibles de 44 px. */
  touch?: boolean;
  /** Faux quand une page du thème recouvre l'Accueil : le clavier n'est plus pour la frise. */
  active: boolean;
}

/** Variables de la feuille de style : la place donnée par le thème, celle du projet et le décalage du fond. */
function placeVars(place: ShellInsets, reserved: number): React.CSSProperties {
  const shift = backgroundShift({ ...place, right: reserved });
  const vars = {
    '--home-top': `${place.top}px`,
    '--dock-width': `${place.left}px`,
    '--view-bottom': `${place.bottom}px`,
    '--stage-right': `${reserved}px`,
    '--shift-x': `${shift.x}px`,
    '--shift-y': `${shift.y}px`,
  };
  return vars as React.CSSProperties;
}

/**
 * L'Accueil, commun aux thèmes : identité à gauche, projet choisi au centre, projets récents dans la bande du bas,
 * remerciements à droite, aux mêmes places que les panneaux de la Prévisualisation.
 */
export const HomeSpace: React.FC<HomeSpaceProps> = ({ recent, place, viewWidth, band, touch = false, active }) => {
  const [phase, setPhase] = useState<IntroPhase>(() => (homeIntroSkipped() ? 'done' : 'waiting'));
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [creditsWanted, setCreditsWanted] = useState<boolean | null>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const takeOff = useCallback(() => setPhase('flying'), []);
  const closeLicense = useCallback(() => setLicenseOpen(false), []);
  const credits = creditsLayout(viewWidth, place.left, creditsWanted);
  const home = useHomeProjects(recent, active && phase === 'done' && !shortcutsOpen);
  const { menu, closeMenu, actions } = home;

  return (
    <div className={styles.home} data-intro={phase} style={placeVars(place, credits.reserved)}>
      <div className={styles.background}>
        <div className={styles.shift}>
          <HomeBackground onReady={notifyHomeReady} />
        </div>
      </div>
      {phase !== 'done' && <HomeLogoIntro slotRef={logoRef} onFlightStart={takeOff} onDone={() => setPhase('done')} />}
      <IdentityDock
        className={styles.piece}
        logoRef={logoRef}
        logoHidden={phase !== 'done'}
        touch={touch}
        onShortcuts={() => setShortcutsOpen(true)}
        onLicense={() => setLicenseOpen(true)}
      />
      {recent.ready && (
        <ProjectStage className={styles.piece} project={home.chosen} touch={touch} onOpen={actions.onOpen} onMenu={actions.onMenu} />
      )}
      <CreditsSheet className={styles.piece} open={credits.open} onToggle={() => setCreditsWanted(!credits.open)} touch={touch} />
      <div className={`${styles.band} ${styles.piece}`} data-apex-chrome-panel>
        <ProjectBand recent={recent} home={home} folded={band.folded} onToggleFold={band.toggle} touch={touch} />
      </div>
      {menu && (
        <ProjectMenu
          {...menu}
          touch={touch}
          onClose={closeMenu}
          onOpen={actions.onOpen}
          onChanged={recent.reload}
          onRemoved={(project) => recent.remove(project.path)}
          onRenamed={home.renamed}
        />
      )}
      {shortcutsOpen && (
        <main className={pages.page} data-apex-chrome-panel>
          <ShortcutsPage onBack={() => setShortcutsOpen(false)} />
        </main>
      )}
      <LicenseDialog open={licenseOpen} onClose={closeLicense} touch={touch} />
    </div>
  );
};
