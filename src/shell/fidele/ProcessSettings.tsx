import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { ApexButton, ApexCheckbox, ApexNumberField, ApexSelect, ApexSideMenu } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { INFILL_MENU } from '@/utils/infillSheets';
import { InfillPatternList } from '@/components/InfillPatternList';
import { ChevronDown, ChevronRight } from '@/lib/icons';
import { unavailableMark } from '@/utils/availability';
import {
  boundsOf,
  ENUM_DESCRIPTIONS,
  ENUM_LABELS,
  getEngineSetting,
  getEngineSettingValue,
  setEngineSettingValue,
  tooltipOf,
  useEngineSettings,
  type EngineSetting,
} from '@/utils/engineSettings';
import { activeCountText, helpOf, pageAtLevel, settingOf, type Level, type Setting, type SettingsPage } from './catalogue';
import { FnIcon } from './FnIcon';
import { groupKey, useFoldedGroups } from './foldedGroups';
import { groupHelpOf } from './groupHelp';
import { settingsIconOf } from './iconNames';
import styles from './ProcessSettings.module.scss';
import { useSettingsTarget } from './settingsTarget';

const PATTERN_PATH = 'toolpath2d.infill_pattern';

const enumLabel = (value: unknown) => ENUM_LABELS[String(value)] ?? String(value);

/** Nombre du moteur ; une fraction s'affiche en pourcentage. */
const EngineNumber: React.FC<{ setting: EngineSetting; label: string }> = ({ setting, label }) => {
  const value = getEngineSettingValue(setting);
  const { min, max } = boundsOf(setting);
  const scale = setting.unit === 'fraction' ? 100 : 1;
  const nullable = setting.type === 'number|null';
  return (
    <ApexNumberField
      className={styles.number}
      value={typeof value === 'number' ? Math.round(value * scale * 1e6) / 1e6 : null}
      onChange={(v) => setEngineSettingValue(setting, v === null ? null : v / scale)}
      min={min * scale}
      max={max === null ? undefined : max * scale}
      step={(setting.step ?? 1) * scale}
      nullable={nullable}
      placeholder={nullable ? 'aucune' : undefined}
      ariaLabel={label}
    />
  );
};

const EngineControl: React.FC<{ setting: EngineSetting; label: string }> = ({ setting, label }) => {
  const value = getEngineSettingValue(setting);
  if (setting.type === 'boolean') {
    return (
      <span className={styles.box}>
        <ApexCheckbox checked={value === true} onChange={(e) => setEngineSettingValue(setting, e.target.checked)} aria-label={label} />
      </span>
    );
  }
  if (setting.path === PATTERN_PATH) {
    const button = (
      <ApexButton size="sm" variant="field" className={styles.choice} aria-label={label}>
        <span>{enumLabel(value)}</span>
        <ChevronRight size={11} aria-hidden />
      </ApexButton>
    );
    return (
      <ApexSideMenu title={label} {...INFILL_MENU} trigger={button} wide>
        {(close) => <InfillPatternList onChosen={close} />}
      </ApexSideMenu>
    );
  }
  if (setting.enum) {
    const options = setting.enum.map((option) => ({ value: option, label: enumLabel(option), tip: ENUM_DESCRIPTIONS[option] ?? '' }));
    const pick = (next: string) => setEngineSettingValue(setting, next);
    return <ApexSelect className={styles.choice} value={String(value)} options={options} onChange={pick} ariaLabel={label} />;
  }
  return <EngineNumber setting={setting} label={label} />;
};

/** Valeur d'un réglage qui n'agit pas encore : celle d'origine, en lecture seule. */
const InertValue: React.FC<{ setting: Setting }> = ({ setting }) => {
  if (setting.kind === 'check') {
    return (
      <span className={styles.box}>
        <ApexCheckbox checked={setting.value === '1'} disabled readOnly aria-label={setting.name} />
      </span>
    );
  }
  return (
    <span className={clsx(styles.value, setting.kind !== 'number' && styles.wide)}>
      <span>{setting.value}</span>
      {setting.kind === 'choice' && <ChevronDown size={11} aria-hidden />}
    </span>
  );
};

/** Ligne d'un réglage ; trouvé par la recherche, il est amené à l'écran et surligné. */
function useFoundRow(id: string) {
  const row = useRef<HTMLDivElement>(null);
  const found = useSettingsTarget()?.id === id;
  useEffect(() => {
    if (found) row.current?.scrollIntoView({ block: 'center' });
  }, [found]);
  return { row, found };
}

const rowClass = (setting: Setting, acting: boolean, found: boolean) =>
  clsx(styles.row, acting ? styles.acting : styles.waiting, setting.kind === 'block' && styles.block, found && styles.found);

const SettingRow: React.FC<{ id: string }> = ({ id }) => {
  const { row, found } = useFoundRow(id);
  const setting = settingOf(id);
  if (!setting) return null;
  const engine = setting.engine ? getEngineSetting(setting.engine) : undefined;
  const help = engine ? tooltipOf(engine).desc : helpOf(setting);
  return (
    <CustomTooltip content={setting.name} description={help}>
      <div
        ref={row}
        data-apex-soon={unavailableMark(!engine && setting.unavailable)}
        className={rowClass(setting, engine !== undefined, found)}
      >
        <span className={styles.label}>{setting.name}</span>
        {engine ? <EngineControl setting={engine} label={setting.name} /> : <InertValue setting={setting} />}
        {setting.kind === 'number' && <span className={styles.unit}>{setting.unit ?? ''}</span>}
      </div>
    </CustomTooltip>
  );
};

interface GroupProps {
  title: string;
  /** À quoi sert la catégorie (bas de l'écran). */
  help: string;
  folded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

/** Catégorie repliable : flèche vers le bas, réglages visibles ; vers la droite, réglages cachés. */
const Group: React.FC<GroupProps> = ({ title, help, folded, onToggle, children }) => {
  return (
    <section>
      <h4 className={styles.group}>
        <CustomTooltip content={title} description={help} bubble={folded ? 'Développer la catégorie' : 'Réduire la catégorie'} inline>
          <ApexButton size="sm" className={styles.fold} aria-expanded={!folded} onClick={onToggle}>
            <ChevronDown className={styles.arrow} size={12} aria-hidden />
            <FnIcon name={settingsIconOf(title)} size={18} />
            {title}
          </ApexButton>
        </CustomTooltip>
      </h4>
      {!folded && children}
    </section>
  );
};

/** Réglages d'une page de Traitement, au niveau choisi. */
export const ProcessSettings: React.FC<{ page: SettingsPage; level: Level; children?: React.ReactNode }> = ({ page, level, children }) => {
  useEngineSettings();
  const { isFolded, toggle } = useFoldedGroups();
  const target = useSettingsTarget();
  // Le réglage trouvé peut être dans une catégorie repliée.
  useEffect(() => {
    const group = target && page.groups.find((g) => g.settings.includes(target.id));
    if (!group) return;
    if (isFolded(groupKey(page.title, group.title))) toggle(groupKey(page.title, group.title));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ne déplie qu'au moment où un réglage est trouvé
  }, [target, page]);
  return (
    <>
      {children}
      {pageAtLevel(page, level).groups.map((group) => (
        <Group
          key={group.title}
          title={group.title}
          help={groupHelpOf(page.title, group.title)}
          folded={isFolded(groupKey(page.title, group.title))}
          onToggle={() => toggle(groupKey(page.title, group.title))}
        >
          {group.settings.map((id) => (
            <SettingRow key={id} id={id} />
          ))}
        </Group>
      ))}
      <p className={styles.note}>{activeCountText(page)}</p>
    </>
  );
};
