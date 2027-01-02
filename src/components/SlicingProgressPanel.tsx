import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { emitApex } from '@/events/apexEvents';
import clsx from 'clsx';
import { Check, X } from '@/lib/icons';
import { sliceController } from '@/utils/sliceController';
import { panelText, sliceStepStatuses, stepMarkTooltip, substepSum, type StepStatus } from '@/utils/sliceProgressView';
import type { SlowStepLevel } from '@/utils/slowStep';
import { slowStepMessage } from '@/utils/slowStep';
import { ApexButton } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import { useSlowStepLevel } from './useSlowStepLevel';
import styles from './SlicingProgressPanel.module.scss';

interface SlicingProgressPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onFinished: () => void;
}

const MARK_CLASS: Record<StepStatus, string> = {
  done: styles.markDone,
  running: styles.markRunning,
  pending: styles.markPending,
  error: styles.markError,
};

/** Une marque d'étape, précédée du trait qui la relie à la précédente. */
const StepMark: React.FC<{ status: StepStatus; first: boolean; prevDone: boolean; stalled: boolean; tooltip: string }> = ({
  status,
  first,
  prevDone,
  stalled,
  tooltip,
}) => (
  <>
    <span className={clsx(styles.link, first && styles.linkFirst, prevDone && styles.linkDone)} aria-hidden />
    <span
      className={clsx(styles.mark, MARK_CLASS[status], stalled && status === 'running' && styles.markStalled)}
      aria-hidden
      data-apex-tooltip={tooltip}
    >
      {status === 'done' && <Check size={13} />}
      {status === 'error' && <X size={13} />}
    </span>
  </>
);

/** Messages sous la barre : attente longue de l'étape, avertissements du moteur à la fin. */
const PanelNotices: React.FC<{ slowLevel: SlowStepLevel | null; warnings: string[] }> = ({ slowLevel, warnings }) => (
  <>
    {slowLevel !== null && (
      <p className={clsx(styles.notice, slowLevel === 'stalled' && styles.noticeStalled)}>{slowStepMessage(slowLevel)}</p>
    )}
    {warnings.length > 0 && <p className={styles.notice}>{warnings.join(' · ')}</p>}
  </>
);

/** Rangée des marques d'étapes. */
/** `stalled` : moteur sans réponse (useSlowStepLevel) : l'étape en cours change de tourniquet. */
const StepMarks: React.FC<{ statuses: StepStatus[]; steps: { slug: string; label: string }[]; stalled: boolean }> = ({
  statuses,
  steps,
  stalled,
}) => (
  <div className={styles.marks}>
    {statuses.map((status, index) => (
      <StepMark
        key={steps[index]?.slug ?? index}
        status={status}
        first={index === 0}
        prevDone={index === 0 || statuses[index - 1] === 'done'}
        stalled={stalled}
        tooltip={stepMarkTooltip(steps[index]?.label ?? '', statuses, index)}
      />
    ))}
  </div>
);

/** Interrompt le tranchage en cours (moteur et sous-processus arrêtés, aucun G-code produit). */
const CancelButton: React.FC<{ cancelling: boolean }> = ({ cancelling }) => (
  <div className={styles.actions}>
    <CustomTooltip
      content="Interrompre le tranchage"
      description="Arrête le moteur sans produire de G-code. Le plateau et les réglages sont conservés."
    >
      <ApexButton variant="field" disabled={cancelling} onClick={() => void sliceController.cancel()}>
        {cancelling ? 'Interruption…' : 'Interrompre'}
      </ApexButton>
    </CustomTooltip>
  </div>
);

/** Annonce la place de la boîte (et sa disparition) : l'Assistant se range à côté pour ne pas la recouvrir. */
function useAnnounceBottom(ref: React.RefObject<HTMLElement | null>, isOpen: boolean): void {
  useEffect(() => {
    const el = ref.current;
    if (!isOpen || !el) return undefined;
    const tell = (bottom: number | null, left: number) =>
      emitApex('apex-slicing-box', { bottom, left, viewport: window.innerHeight, screenWidth: window.innerWidth });
    const announce = () => tell(el.getBoundingClientRect().bottom, el.getBoundingClientRect().left);
    announce();
    const observer = new ResizeObserver(announce);
    observer.observe(el);
    window.addEventListener('resize', announce);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', announce);
      tell(null, 0);
    };
  }, [ref, isOpen]);
}

// L'avancement vient uniquement des lignes de progression du moteur (cf. utils/sliceController.ts) : aucune minuterie.
export const SlicingProgressPanel: React.FC<SlicingProgressPanelProps> = ({ isOpen, onClose, onFinished }) => {
  const slice = useSyncExternalStore(sliceController.subscribe, sliceController.getState);
  const isDone = slice.phase === 'done';
  const isFailed = slice.phase === 'failed' || slice.phase === 'cancelled';
  const slowLevel = useSlowStepLevel(slice.phase === 'running', slice.stepIndex, slice.fraction + substepSum(slice));

  const panelRef = useRef<HTMLElement>(null);
  useAnnounceBottom(panelRef, isOpen);

  // Pas de croix pendant le tranchage ; après un échec ou une annulation, elle ferme le panneau.
  const close = () => {
    sliceController.reset();
    onClose();
  };

  // Fin du tranchage : on passe directement à la Prévisualisation, sans bouton intermédiaire.
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  useEffect(() => {
    if (isOpen && isDone) onFinishedRef.current();
  }, [isOpen, isDone]);

  if (!isOpen) return null;

  const { label, detail, percent } = panelText(slice);
  return (
    <aside
      ref={panelRef}
      className={styles.panel}
      role="status"
      aria-live="polite"
      data-apex-tooltip="Progression du tranchage : étapes du moteur et avancement de l'étape en cours."
    >
      {isFailed && (
        <ApexButton icon size="sm" className={styles.close} aria-label="Fermer" onClick={close}>
          <X size={14} />
        </ApexButton>
      )}
      <StepMarks statuses={sliceStepStatuses(slice)} steps={slice.steps} stalled={slowLevel === 'stalled'} />
      <p className={styles.label}>{label}</p>
      {detail && <p className={styles.notice}>{detail}</p>}
      {!isFailed && (
        <>
          <div className={clsx(styles.track, slowLevel !== null && styles.trackSlow, slowLevel === 'stalled' && styles.trackStalled)}>
            <div className={styles.fill} style={{ width: `${percent}%` }} />
          </div>
          <p className={styles.caption}>{percent} % effectués</p>
        </>
      )}
      {slice.phase === 'running' && <CancelButton cancelling={slice.cancelling} />}
      <PanelNotices slowLevel={slowLevel} warnings={isDone ? slice.warnings : []} />
    </aside>
  );
};
