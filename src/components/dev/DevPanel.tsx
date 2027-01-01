import React, { useCallback, useEffect, useState } from 'react';
import { useDragControls } from 'framer-motion';
import { ApexButton } from '@/components/apex-ui';
import { ApexSlider } from '@/components/ApexSlider';
import { CustomTooltip } from '@/components/CustomTooltip';
import { GlassPanel } from '@/components/GlassPanel';
import { emitApex } from '@/events/apexEvents';
import { X } from '@/lib/icons';
import { isDevPanelShortcut } from '@/utils/devPanelShortcut';
import { REBUILD_RISK } from '@/utils/explorer/engineTrouble';
import { AssistantSchema } from './AssistantSchema';
import type { Dead } from './schemaShape';
import styles from './DevPanel.module.scss';

const NONE: Dead = [false, false];
const BOTH: Dead = [true, true];
const HUMAN = {
  label: 'Devenir humain',
  desc: 'Éteint les deux réacteurs : l’Assistant tombe, rebondit, échoue à les rallumer, puis devient humain jusqu’à la fermeture de l’application.',
};
const REBUILD_TIP = {
  title: 'Démontage d’un réacteur',
  desc: 'Chances qu’un réacteur mis en panne par ce panneau se démonte et se remonte. « Les deux en panne » n’en dépend pas. Double-clic : valeur normale.',
};
const ABSENT = 'L’Assistant n’est pas disponible ici, ou sa bulle est ouverte : referme-la.';

const FAULTS: readonly { label: string; desc: string; dead: Dead }[] = [
  { label: 'Réacteur gauche en panne', desc: 'Éteint le réacteur gauche de l’Assistant, à gauche de l’écran.', dead: [true, false] },
  { label: 'Les deux en panne', desc: 'Éteint les deux réacteurs de l’Assistant : il tombe.', dead: [true, true] },
  { label: 'Réacteur droit en panne', desc: 'Éteint le réacteur droit de l’Assistant, à droite de l’écran.', dead: [false, true] },
];

/** Demande la panne, jusqu'à la métamorphose si `human` (ADR 0022), avec `rebuild` chances de démontage ; faux si l'Assistant n'est pas là pour la jouer. */
function breakEngines(order: { dead: Dead; human?: boolean; rebuild?: number }): boolean {
  let taken = false;
  emitApex('apex-explorer-break', { ...order, accept: () => (taken = true) });
  return taken;
}

function useDevPanel() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isDevPanelShortcut(e)) return;
      e.preventDefault();
      setOpen((value) => !value);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return { open, close: useCallback(() => setOpen(false), []) };
}

const percent = (v: number) => `${Math.round(100 * v)} %`;

/** `rebuild` est gardé par le panneau : le fermer ne remet pas le curseur à sa valeur normale. */
const EngineFaults: React.FC<{ rebuild: number; onRebuild: (chance: number) => void }> = ({ rebuild, onRebuild }) => {
  const [aimed, setAimed] = useState<Dead>(NONE);
  const [note, setNote] = useState('');
  return (
    <>
      <AssistantSchema aimed={aimed} />
      <div className={styles.buttons}>
        {FAULTS.map(({ label, desc, dead }) => (
          <CustomTooltip key={label} inline content={label} description={desc}>
            <ApexButton
              size="sm"
              variant="field"
              onPointerEnter={() => setAimed(dead)}
              onPointerLeave={() => setAimed(NONE)}
              onFocus={() => setAimed(dead)}
              onBlur={() => setAimed(NONE)}
              onClick={() => setNote(breakEngines({ dead, rebuild }) ? '' : ABSENT)}
            >
              {label}
            </ApexButton>
          </CustomTooltip>
        ))}
      </div>
      <div className={styles.human}>
        <CustomTooltip inline content={HUMAN.label} description={HUMAN.desc}>
          <ApexButton
            size="sm"
            variant="field"
            onPointerEnter={() => setAimed(BOTH)}
            onPointerLeave={() => setAimed(NONE)}
            onClick={() => setNote(breakEngines({ dead: BOTH, human: true }) ? '' : ABSENT)}
          >
            {HUMAN.label}
          </ApexButton>
        </CustomTooltip>
      </div>
      <CustomTooltip content={REBUILD_TIP.title} description={REBUILD_TIP.desc}>
        <ApexSlider
          label={REBUILD_TIP.title}
          value={rebuild}
          onChange={onRebuild}
          min={0}
          max={1}
          step={0.05}
          defaultValue={REBUILD_RISK.one}
          format={percent}
        />
      </CustomTooltip>
      <p className={styles.note} role="status">
        {note}
      </p>
    </>
  );
};

/** Panneau de développeur (Ctrl + Alt + D) : provoque les pannes de l'Assistant (ADR 0020). Se déplace à la souris. */
const DevPanel: React.FC = () => {
  const { open, close } = useDevPanel();
  const [rebuild, setRebuild] = useState<number>(REBUILD_RISK.one);
  const drag = useDragControls();
  /** Tirer le curseur ou cliquer un bouton ne déplace pas le panneau. */
  const grab = (e: React.PointerEvent) => {
    if (!(e.target as Element).closest('button, [role="slider"]')) drag.start(e);
  };
  return (
    <GlassPanel
      portal
      open={open}
      smoky
      drag
      dragControls={drag}
      dragListener={false}
      onPointerDown={grab}
      dragMomentum={false}
      className={styles.panel}
      data-apex-tooltip="Panneau de développeur"
    >
      <div className={styles.head}>
        Développeur : pannes de l’Assistant
        <CustomTooltip inline content="Fermer" description="Ferme le panneau de développeur (Ctrl + Alt + D).">
          <ApexButton icon size="sm" aria-label="Fermer" onClick={close}>
            <X size={14} />
          </ApexButton>
        </CustomTooltip>
      </div>
      <EngineFaults rebuild={rebuild} onRebuild={setRebuild} />
    </GlassPanel>
  );
};
export default DevPanel;
