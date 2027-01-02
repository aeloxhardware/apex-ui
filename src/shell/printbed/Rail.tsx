import React from 'react';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { X } from '@/lib/icons';
import { FnButton } from '../fidele/FnButton';
import { Segments } from '../fidele/FnGroups';
import { FnIcon } from '../fidele/FnIcon';
import { PerspectiveButton } from '../fidele/ViewBox';
import { ObjectList, usePlateObjects } from '../fidele/ObjectList';
import { FilamentSection, PrinterSection, ProcessSection, SlicingMode } from '../fidele/SettingsDock';
import dock from '../fidele/SettingsDock.module.scss';
import type { CommandContext } from '../fidele/commands';
import styles from './Printbed.module.scss';

export type DrawerId = 'machine' | 'filament' | 'settings' | 'objects' | 'axes';

// Noms et textes à valider par l'utilisateur.
const DRAWERS: readonly { id: DrawerId; label: string; icon: string; help: string }[] = [
  { id: 'machine', label: 'Machine', icon: 'o:printer', help: 'Imprimante, buse et plateau.' },
  { id: 'filament', label: 'Filament', icon: 'o:filament', help: 'Bobines chargées et bibliothèque de filaments.' },
  { id: 'settings', label: 'Réglages', icon: 'o:process', help: 'Réglages de découpe, par catégorie.' },
  { id: 'objects', label: 'Objets', icon: 'o:apex/arbre', help: 'Objets du plateau et réglages par objet.' },
  { id: 'axes', label: '5 axes', icon: 'o:apex/cinq-axes', help: 'Mode de tranchage et nombre d’axes.' },
];

const VIEW_BUTTONS = ['w.accueil', 'w.orbite', 'w.ajuster', 'w.menu'] as const;

interface RailProps {
  open: DrawerId | null;
  onToggle: (id: DrawerId) => void;
}

/** Colonne de gauche : ce qui ouvre le tiroir en haut, la vue en bas. Grosses cibles, pour le doigt. */
export const Rail: React.FC<RailProps> = ({ open, onToggle }) => (
  <nav className={styles.rail} data-apex-chrome-panel data-apex-tooltip="Imprimante, filaments, réglages, objets et vue.">
    {DRAWERS.map(({ id, label, icon, help }) => (
      <CustomTooltip key={id} content={label} description={help} inline>
        <ApexButton className={styles.railButton} aria-pressed={open === id} onClick={() => onToggle(id)}>
          <FnIcon name={icon} size={22} />
          <span>{label}</span>
        </ApexButton>
      </CustomTooltip>
    ))}
    <span className={styles.push} />
    {VIEW_BUTTONS.map((id) => (
      <FnButton key={id} id={id} iconSize={20} />
    ))}
    <PerspectiveButton iconSize={20} />
  </nav>
);

const Objects: React.FC = () => {
  const objects = usePlateObjects();
  return (
    <section className={dock.section}>
      <Segments ids={['s.global', 's.objets']} label="Portée des réglages" />
      <ObjectList {...objects} />
    </section>
  );
};

const Content: React.FC<{ id: DrawerId; settings: CommandContext['settings'] }> = ({ id, settings }) => {
  if (id === 'machine') return <PrinterSection />;
  if (id === 'filament') return <FilamentSection />;
  if (id === 'objects') return <Objects />;
  if (id === 'settings') return <ProcessSection scope={settings.scope} level={settings.level} axesLevel={settings.axesLevel} />;
  return (
    <section className={dock.section}>
      <SlicingMode />
    </section>
  );
};

/** Tiroir à côté du rail : fermé par défaut, le plateau garde toute la place. */
export const Drawer: React.FC<{ id: DrawerId; settings: CommandContext['settings']; onClose: () => void }> = ({
  id,
  settings,
  onClose,
}) => {
  const title = DRAWERS.find((drawer) => drawer.id === id)?.label ?? '';
  return (
    <aside className={styles.drawer} data-apex-chrome-panel data-apex-tooltip={`Tiroir « ${title} ».`}>
      <div className={styles.drawerHead}>
        <CustomTooltip content="Fermer" description="Referme le tiroir." inline>
          <ApexButton className={styles.icon} aria-label="Fermer" onClick={onClose}>
            <X size={18} aria-hidden />
          </ApexButton>
        </CustomTooltip>
      </div>
      <Content id={id} settings={settings} />
    </aside>
  );
};
