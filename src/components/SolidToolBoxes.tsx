import React, { useEffect, useState } from 'react';
import { emitApex, onApex } from '@/events/apexEvents';
import type { Measure } from '@/utils/measure';
import { OBJECT_TOOL_TIPS as TIPS } from '@/utils/objectToolTips';
import type { BooleanOp } from '@/utils/solids';
import { ApexButton, ApexSelect, ApexSlider, type ApexSelectOption } from './apex-ui';
import { bottomTip } from './edit-node/bottomTooltip';
import { ToolPanel, ToolStatus, type ToolPanelProps } from './ToolPanel';
import styles from './ToolPanel.module.scss';
import { useSelectedNames, useToolStatus } from './useToolState';

/**
 * Panneaux des outils d'objet de Préparation : booléen, simplifier, mesurer, assembler. Ils ne touchent pas à la scène : ils envoient leurs
 * réglages et reçoivent les résultats par événements (viewport/viewportSolidTools.ts et viewportMeasure.ts).
 */
type BoxProps = Pick<ToolPanelProps, 'anchorRef'>;
type Tip = (typeof TIPS)[keyof typeof TIPS];
const tip = (t: Tip) => bottomTip(t.title, t.desc);

const OPERATIONS: readonly ApexSelectOption<BooleanOp>[] = [
  { value: 'union', label: 'Réunir', tip: 'Ne fait qu’un modèle de tous ceux sélectionnés.' },
  { value: 'subtract', label: 'Soustraire', tip: 'Retire les autres modèles du modèle de départ.' },
  { value: 'intersect', label: 'Croiser', tip: 'Ne garde que la matière commune à tous les modèles.' },
];

export const BooleanBox: React.FC<BoxProps> = ({ anchorRef }) => {
  const names = useSelectedNames();
  const status = useToolStatus();
  const [op, setOp] = useState<BooleanOp>('subtract');
  const [chosen, setChosen] = useState<string | null>(null);
  const base = chosen !== null && names.includes(chosen) ? chosen : (names[0] ?? '');
  const ready = names.length > 1;
  return (
    <ToolPanel anchorRef={anchorRef} tip={TIPS.boolean}>
      <div className={styles.line}>
        <span className={styles.label}>Opération</span>
        <ApexSelect value={op} options={OPERATIONS} ariaLabel="Opération booléenne" onChange={setOp} />
      </div>
      <div className={styles.line} {...tip(TIPS.base)}>
        <span className={styles.label}>Modèle de départ</span>
        <ApexSelect
          className={styles.name}
          value={base}
          options={names.map((name) => ({ value: name, label: name }))}
          disabled={!ready}
          ariaLabel="Modèle de départ"
          onChange={setChosen}
        />
      </div>
      <ApexButton variant="accent" disabled={!ready || status.busy} onClick={() => emitApex('apex-boolean-perform', { op, base })}>
        {OPERATIONS.find((o) => o.value === op)?.label}
      </ApexButton>
      <ToolStatus status={status} hint={ready ? null : 'Sélectionnez au moins deux modèles (Ctrl + clic).'} />
    </ToolPanel>
  );
};

const count = (n: number) => Math.round(n).toLocaleString('fr-FR');

/** Nombre de triangles de la sélection, demandé à l'ouverture puis suivi. */
function useSimplifyTarget() {
  const [target, setTarget] = useState({ count: 0, triangles: 0 });
  useEffect(() => {
    const off = onApex('apex-simplify-target', setTarget);
    emitApex('apex-simplify-target-request');
    return off;
  }, []);
  return target;
}

export const SimplifyBox: React.FC<BoxProps> = ({ anchorRef }) => {
  const target = useSimplifyTarget();
  const status = useToolStatus();
  const [percent, setPercent] = useState(50);
  const keep = percent / 100;
  const ready = target.count > 0;
  return (
    <ToolPanel anchorRef={anchorRef} tip={TIPS.simplify}>
      <div {...tip(TIPS.keep)}>
        <ApexSlider
          label="Triangles gardés"
          value={percent}
          min={1}
          max={99}
          step={1}
          defaultValue={50}
          format={(v) => `${Math.round(v)} %`}
          ariaLabel="Part des triangles gardée"
          onChange={setPercent}
        />
      </div>
      <p className={styles.note}>
        {count(target.triangles)} triangles, {count(target.triangles * keep)} après simplification.
      </p>
      <ApexButton variant="accent" disabled={!ready || status.busy} onClick={() => emitApex('apex-simplify-perform', { keep })}>
        Simplifier
      </ApexButton>
      <ToolStatus status={status} hint={ready ? null : 'Sélectionnez un modèle.'} />
    </ToolPanel>
  );
};

const mm = (v: number) => `${v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mm`;
const degrees = (v: number) => `${v.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}°`;

const Row: React.FC<{ label: string; value: string; tipText?: Tip }> = ({ label, value, tipText }) => (
  <div className={styles.line} {...(tipText ? tip(tipText) : {})}>
    <span className={styles.label}>{label}</span>
    <span className={styles.value}>{value}</span>
  </div>
);

const MeasureRows: React.FC<{ measure: Measure }> = ({ measure: { distance, along, faceAngle, gap } }) => (
  <>
    <Row label="Distance" value={mm(distance)} />
    <Row label="X / Y / Z" value={[along.x, along.y, along.z].map(mm).join(' / ')} />
    {gap !== null && <Row label="Écart des faces" value={mm(gap)} tipText={TIPS.gap} />}
    <Row label="Angle des faces" value={degrees(faceAngle)} tipText={TIPS.angle} />
  </>
);

export const MeasureBox: React.FC<BoxProps> = ({ anchorRef }) => {
  const [{ points, measure }, setResult] = useState<{ points: number; measure: Measure | null }>({ points: 0, measure: null });
  useEffect(() => onApex('apex-measure-result', setResult), []);
  return (
    <ToolPanel anchorRef={anchorRef} tip={TIPS.measure}>
      {measure ? (
        <MeasureRows measure={measure} />
      ) : (
        <p className={styles.note}>{points === 0 ? 'Cliquez un premier point sur un modèle.' : 'Cliquez le second point.'}</p>
      )}
      <ApexButton variant="field" disabled={points === 0} onClick={() => emitApex('apex-measure-clear')} {...tip(TIPS.clear)}>
        Effacer
      </ApexButton>
    </ToolPanel>
  );
};

export const AssembleBox: React.FC<BoxProps> = ({ anchorRef }) => {
  const [moving, setMoving] = useState<string | null>(null);
  useEffect(() => onApex('apex-assemble-step', (step) => setMoving(step.moving)), []);
  return (
    <ToolPanel anchorRef={anchorRef} tip={TIPS.assemble}>
      <p className={styles.note}>
        {moving === null ? '1. Cliquez une face de la pièce à déplacer.' : `2. Cliquez la face qui doit recevoir « ${moving} ».`}
      </p>
    </ToolPanel>
  );
};
