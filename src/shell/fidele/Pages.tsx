import React from 'react';
import { ProjectSettingsPanel } from '@/components/ProjectSettingsPanel';
import { fnOf, isSoon, stateNote, zoneOf } from './catalogue';
import type { FidelePage } from './commands';
import { StateMark } from './FnButton';
import { FnIcon } from './FnIcon';
import styles from './Pages.module.scss';

/** Fonctions prévues, chacune avec ce qu'elle fera ; aucune n'agit encore. */
const Planned: React.FC<{ ids: string[] }> = ({ ids }) => (
  <ul className={styles.list}>
    {ids.map((id) => {
      const fn = fnOf(id);
      return (
        <li key={id} className={styles.row} data-apex-soon={isSoon(fn) || undefined} data-apex-tooltip={`${fn.help} ${stateNote(fn)}`}>
          <span className={styles.icon}>
            <FnIcon name={fn.icon} />
          </span>
          <span className={styles.name}>{fn.name}</span>
          <span className={styles.help}>{fn.help}</span>
          <StateMark fn={fn} />
        </li>
      );
    })}
  </ul>
);

const isPointless = (id: string) => fnOf(id).state === 'S';

const Device: React.FC<{ printer: string }> = ({ printer }) => (
  <>
    <h1>Appareil</h1>
    <p>Aucune machine reliée.</p>
    <h2>Machine reliée</h2>
    <Planned ids={['s.connex', ...zoneOf('ap').filter((id) => !isPointless(id))]} />
    <h2>Sans objet pour {printer}</h2>
    <Planned ids={zoneOf('ap').filter(isPointless)} />
  </>
);

const Calibration: React.FC = () => (
  <>
    <h1>Calibration</h1>
    <p>Des pièces de test pour régler le filament et la machine.</p>
    <Planned ids={zoneOf('m.calib')} />
  </>
);

/** Page du thème, sur toute la surface sous les onglets. */
export const Page: React.FC<{ page: FidelePage; printer: string }> = ({ page, printer }) => (
  <main className={styles.page} data-apex-chrome-panel>
    {page === 'device' && <Device printer={printer} />}
    {page === 'calibration' && <Calibration />}
    {page === 'project' && (
      <div className={styles.project}>
        <ProjectSettingsPanel />
      </div>
    )}
  </main>
);
