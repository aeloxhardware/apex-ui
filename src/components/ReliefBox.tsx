import React, { useEffect, useMemo, useState } from 'react';
import { emitApex } from '@/events/apexEvents';
import { OBJECT_TOOL_TIPS as TIPS } from '@/utils/objectToolTips';
import type { ReliefTool } from '@/utils/objectTools';
import type { ReliefShape } from '@/utils/reliefShape';
import { imageRelief, svgRelief, textRelief, type ReliefSource } from '@/utils/reliefSources';
import { ApexButton, ApexCheckbox, ApexNumberField, ApexSelect, ApexSlider, ApexTextField, type ApexSelectOption } from './apex-ui';
import { bottomTip } from './edit-node/bottomTooltip';
import { ToolPanel, ToolStatus, type ToolPanelProps } from './ToolPanel';
import styles from './ToolPanel.module.scss';
import { useToolStatus } from './useToolState';

/** Panneau des outils Texte, Dessin SVG et Relief d'après une image. La pose se fait dans la vue (viewport/viewportRelief.ts). */
interface Form {
  text: string;
  font: string;
  bold: boolean;
  file: File | null;
  inverted: boolean;
  size: number;
  depth: number;
  sink: number;
  turn: number;
  mode: 'raised' | 'engraved';
}

const FONTS: readonly ApexSelectOption<string>[] = [
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: 'Verdana, sans-serif', label: 'Verdana' },
  { value: '"Times New Roman", serif', label: 'Times New Roman' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: '"Courier New", monospace', label: 'Courier New' },
  { value: 'Impact, sans-serif', label: 'Impact' },
];

const MODES: readonly ApexSelectOption<Form['mode']>[] = [
  { value: 'raised', label: 'En relief', tip: TIPS.mode.desc },
  { value: 'engraved', label: 'En creux', tip: TIPS.mode.desc },
];

/** Réglages gardés d'une ouverture à l'autre, outil par outil. */
const START: Form = {
  text: 'Apex',
  font: 'Arial, sans-serif',
  bold: true,
  file: null,
  inverted: false,
  size: 10,
  depth: 1,
  sink: 1,
  turn: 0,
  mode: 'raised',
};
const remembered: Record<ReliefTool, Form> = { text: START, svg: { ...START, size: 20 }, displace: { ...START, size: 30 } };

type Change = (change: Partial<Form>) => void;
interface PartProps {
  form: Form;
  change: Change;
}

const NumberRow: React.FC<
  PartProps & { name: 'size' | 'depth' | 'sink'; label: string; tipText: { title: string; desc: string }; min: number; step: number }
> = ({ form, change, name, label, tipText, min, step }) => (
  <div className={styles.line} {...bottomTip(tipText.title, tipText.desc)}>
    <span className={styles.label}>{label}</span>
    <ApexNumberField
      className={styles.number}
      value={form[name]}
      min={min}
      max={500}
      step={step}
      suffix="mm"
      ariaLabel={`${label} (mm)`}
      onChange={(v) => v !== null && change({ [name]: v })}
    />
  </div>
);

const TextPart: React.FC<PartProps> = ({ form, change }) => (
  <>
    <ApexTextField value={form.text} aria-label="Texte" placeholder="Texte" onChange={(e) => change({ text: e.target.value })} />
    <div className={styles.line} {...bottomTip(TIPS.font.title, TIPS.font.desc)}>
      <span className={styles.label}>Police</span>
      <label className={styles.check}>
        <ApexCheckbox checked={form.bold} onChange={(e) => change({ bold: e.target.checked })} />
        Gras
      </label>
      <ApexSelect value={form.font} options={FONTS} ariaLabel="Police" onChange={(font) => change({ font })} />
    </div>
  </>
);

function pickFile(accept: string, onFile: (file: File) => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) onFile(file);
  };
  input.click();
}

const FilePart: React.FC<PartProps & { tool: ReliefTool }> = ({ form, change, tool }) => (
  <div className={styles.line}>
    <span className={styles.label}>{form.file?.name ?? 'Aucun fichier'}</span>
    {tool === 'displace' && (
      <label className={styles.check} {...bottomTip(TIPS.invert.title, TIPS.invert.desc)}>
        <ApexCheckbox checked={form.inverted} onChange={(e) => change({ inverted: e.target.checked })} />
        Inverser
      </label>
    )}
    <ApexButton
      variant="field"
      onClick={() => pickFile(tool === 'svg' ? '.svg' : '.png,.jpg,.jpeg,.webp,.bmp', (file) => change({ file }))}
      {...bottomTip(TIPS[tool].title, TIPS[tool].desc)}
    >
      Choisir…
    </ApexButton>
  </div>
);

/** Dessin du fichier choisi, relu quand le fichier ou l'inversion change. */
function useFileSource(tool: ReliefTool, file: File | null, inverted: boolean) {
  const [loaded, setLoaded] = useState<{ source: ReliefSource | null; error: string | null }>({ source: null, error: null });
  useEffect(() => {
    if (!file) return undefined;
    let current = true;
    const reading = tool === 'svg' ? svgRelief(file) : imageRelief(file, inverted);
    reading.then(
      (source) => current && setLoaded({ source, error: null }),
      (error: unknown) => current && setLoaded({ source: null, error: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      current = false;
    };
  }, [tool, file, inverted]);
  return loaded;
}

function useRelief(tool: ReliefTool, form: Form): { shape: ReliefShape | null; error: string | null } {
  const { text, font, bold, file, inverted, size, depth, sink, turn, mode } = form;
  const { source, error } = useFileSource(tool, file, inverted);
  const shape = useMemo(
    () => (tool === 'text' ? textRelief(text, { font, bold }, size) : (source?.(size) ?? null)),
    [tool, text, font, bold, source, size],
  );
  useEffect(
    () => emitApex('apex-relief-settings', { shape, depth, sink, turn, engrave: mode === 'engraved' }),
    [shape, depth, sink, turn, mode],
  );
  return { shape, error };
}

const ReliefBox: React.FC<Pick<ToolPanelProps, 'anchorRef'> & { tool: ReliefTool }> = ({ anchorRef, tool }) => {
  const [form, setForm] = useState(remembered[tool]);
  const status = useToolStatus();
  const { shape, error } = useRelief(tool, form);
  const change: Change = (next) => {
    remembered[tool] = { ...form, ...next };
    setForm(remembered[tool]);
  };
  const part = { form, change };
  const hint = shape ? 'Cliquez la face du modèle qui doit porter le dessin.' : (error ?? 'Rien à poser pour l’instant.');
  return (
    <ToolPanel anchorRef={anchorRef} tip={TIPS[tool]}>
      {tool === 'text' ? <TextPart {...part} /> : <FilePart {...part} tool={tool} />}
      <div className={styles.line} {...bottomTip(TIPS.mode.title, TIPS.mode.desc)}>
        <span className={styles.label}>Pose</span>
        <ApexSelect value={form.mode} options={MODES} ariaLabel="Relief ou creux" onChange={(mode) => change({ mode })} />
      </div>
      <NumberRow {...part} name="size" label="Taille" tipText={TIPS.size} min={1} step={1} />
      <NumberRow
        {...part}
        name="depth"
        label={form.mode === 'raised' ? 'Hauteur' : 'Profondeur'}
        tipText={TIPS.depth}
        min={0.1}
        step={0.1}
      />
      {form.mode === 'raised' && <NumberRow {...part} name="sink" label="Ancrage" tipText={TIPS.sink} min={0} step={0.5} />}
      <div {...bottomTip(TIPS.turn.title, TIPS.turn.desc)}>
        <ApexSlider
          label="Rotation"
          value={form.turn}
          min={-180}
          max={180}
          step={1}
          snapPoints={[-90, 0, 90]}
          defaultValue={0}
          format={(v) => `${Math.round(v)}°`}
          ariaLabel="Rotation du dessin"
          onChange={(turn) => change({ turn })}
        />
      </div>
      <ToolStatus status={status} hint={hint} />
    </ToolPanel>
  );
};

export default ReliefBox;
