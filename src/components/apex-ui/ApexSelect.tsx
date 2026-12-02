import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import * as Popover from '@radix-ui/react-popover';
import { hideBottomTip, showBottomTip } from '../edit-node/bottomTooltip';
import styles from './ApexSelect.module.scss';

export interface ApexSelectOption<T extends string> {
  value: T;
  label: string;
  /** Explication pour un novice, affichée dans l'infobulle de bas d'écran au survol de l'option. */
  tip?: string;
}

interface SelectProps<T extends string> {
  value: T;
  options: readonly ApexSelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  /**
   * Look « champ de formulaire » : pleine largeur, 32 px, texte clair (comme ApexTextField), et la liste se déplie EN LIGNE,
   * en poussant les contrôles du dessous (animation fluide), au lieu de flotter par-dessus. Défaut : pastille compacte
   * de barre d'outils avec menu flottant.
   */
  block?: boolean;
  className?: string | undefined;
  ariaLabel?: string | undefined;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
}

const Chevron = ({ className }: { className?: string }) => (
  <svg className={clsx(styles.chevron, className)} width="8" height="5" viewBox="0 0 8 5" fill="none" aria-hidden>
    <path d="M1 1L4 4L7 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Les choix, communs au menu flottant et à la liste en ligne. */
function OptionList<T extends string>({
  options,
  value,
  onPick,
  className,
}: {
  options: readonly ApexSelectOption<T>[];
  value: T;
  onPick: (value: T) => void;
  className: string;
}) {
  return (
    <ul className={className}>
      {options.map((o) => (
        <li key={o.value}>
          <button
            type="button"
            className={clsx(styles.item, o.value === value && styles.itemActive)}
            onPointerEnter={() => (o.tip ? showBottomTip({ title: o.label, desc: o.tip }) : hideBottomTip())}
            onPointerLeave={hideBottomTip}
            onClick={() => {
              // La liste se referme sous le pointeur, sans pointerleave : effacer l'explication.
              hideBottomTip();
              onPick(o.value);
            }}
          >
            {o.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Liste en ligne (`block`) : se déplie sous le champ en poussant ce qui suit ; se referme au choix, à Échap ou au clic ailleurs. */
function InlineSelect<T extends string>({ value, options, onChange, disabled, className, ariaLabel, ...hover }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const active = options.find((o) => o.value === value);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div ref={root} className={styles.inline}>
      <button
        type="button"
        className={clsx(styles.trigger, styles.block, className)}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        data-state={open ? 'open' : 'closed'}
        onClick={() => setOpen((o) => !o)}
        {...hover}
      >
        <span className={styles.value}>{active?.label ?? ''}</span>
        <Chevron className={clsx(styles.chevronTurn, open && styles.chevronOpen)} />
      </button>
      <div className={clsx(styles.collapse, open && styles.collapseOpen)} aria-hidden={!open}>
        <div className={styles.collapseInner}>
          <OptionList
            className={styles.inlineList}
            options={options}
            value={value}
            onPick={(v) => {
              onChange(v);
              setOpen(false);
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** Menu flottant (pastille compacte de barre d'outils). */
function PopoverSelect<T extends string>({ value, options, onChange, disabled, className, ariaLabel, ...hover }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const active = options.find((o) => o.value === value);
  return (
    <Popover.Root open={open && !disabled} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button type="button" className={clsx(styles.trigger, className)} disabled={disabled} aria-label={ariaLabel} {...hover}>
          <span className={styles.value}>{active?.label ?? ''}</span>
          <Chevron />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={styles.menu} align="end" sideOffset={6} collisionPadding={12}>
          <OptionList
            className={styles.list}
            options={options}
            value={value}
            onPick={(v) => {
              onChange(v);
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/**
 * LA liste déroulante d'Apex (verre flouté, sans contour, choix actif en ambre) : remplace le
 * `<select>` natif, dont le menu est dessiné par le système. Même vocabulaire que le menu
 * « Coloration » de la légende (GCodeLineTypeLegend).
 */
export function ApexSelect<T extends string>({ block = false, ...props }: SelectProps<T>) {
  return block ? <InlineSelect {...props} /> : <PopoverSelect {...props} />;
}
