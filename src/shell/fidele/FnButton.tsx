import React, { useRef } from 'react';
import clsx from 'clsx';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { ChevronDown } from '@/lib/icons';
import { useCommands, type Action } from './actions';
import { fnOf, helpOf, zoneOf, type Fn } from './catalogue';
import { FnIcon } from './FnIcon';
import { iconNameOf } from './iconNames';
import { iconStateOf } from './iconStates';
import styles from './FnButton.module.scss';

export type FnLook = 'tool' | 'field' | 'tab' | 'segment' | 'category' | 'main' | 'second' | 'menu';

interface FnButtonProps {
  id: string;
  /** Texte du bouton ; `true` : le nom de la commande ; absent : icône seule. */
  text?: string | boolean;
  /** `false` : sans icône. */
  icon?: string | false;
  /** Dessin qui remplace l'icône du catalogue. */
  art?: React.ReactNode;
  iconSize?: number;
  look?: FnLook;
  chevron?: boolean;
  /** Sans repère d'état (cas où le voisinage le porte déjà). */
  unmarked?: boolean;
  grow?: boolean;
  className?: string;
}

/** Repère d'une commande qui n'agit pas encore : cercle, tiret (sans objet), « ? » (à confirmer). */
export const StateMark: React.FC<{ fn: Fn }> = ({ fn }) => {
  if (fn.question) return <span className={clsx(styles.mark, styles.markQuestion)}>?</span>;
  if (fn.state === 'P') return null;
  return <span className={clsx(styles.mark, fn.state === 'S' && styles.markNone)} aria-hidden />;
};

const inert = (fn: Fn, action: Action, opensMenu: boolean) => (!action.run && !opensMenu) || Boolean(action.off) || fn.state === 'S';

/** Nom de zone du menu qu'ouvre la commande, si elle en ouvre un et n'agit pas elle-même. */
const menuOf = (fn: Fn, action: Action) => (action.run ? undefined : fn.menu);

/** Barre de menus : un menu ouvert, survoler un autre titre y passe. */
const slidesTo = (look: FnLook | undefined, menu: string, openZone: string | null) =>
  look === 'menu' && openZone !== null && openZone !== menu && zoneOf('barre').some((id) => fnOf(id).menu === openZone);

const titleOf = (fn: Fn) => (fn.shortcut ? `${fn.name} (${fn.shortcut})` : fn.name);

/** Ce que fait le bouton : agir, ouvrir un menu, ou rien (`off`). */
function useFnAction(id: string, look: FnLook | undefined) {
  const ref = useRef<HTMLButtonElement>(null);
  const { actions, openMenu, openZone } = useCommands();
  const fn = fnOf(id);
  const action = actions[id] ?? {};
  const menu = menuOf(fn, action);
  const off = inert(fn, action, menu !== undefined);
  const open = () => menu && ref.current && openMenu(menu, ref.current);
  return {
    ref,
    fn,
    action,
    off,
    expanded: menu ? { 'aria-haspopup': 'menu' as const, 'aria-expanded': openZone === menu } : {},
    onClick: () => {
      if (off) return;
      if (menu) open();
      else action.run?.();
    },
    onPointerEnter: () => {
      if (menu && slidesTo(look, menu, openZone)) open();
    },
  };
}

type FaceProps = Pick<FnButtonProps, 'id' | 'icon' | 'art' | 'iconSize' | 'chevron' | 'unmarked'> & {
  fn: Fn;
  label: string | false | undefined;
  state: number;
};

const Face: React.FC<FaceProps> = ({ id, fn, label, icon, art, iconSize = 16, chevron, unmarked, state }) => (
  <>
    {art || (icon !== false && <FnIcon name={icon ?? iconNameOf(id)} size={iconSize} state={state} />)}
    {label && <span className={styles.text}>{label}</span>}
    {chevron && <ChevronDown className={styles.chevron} size={12} aria-hidden />}
    {!unmarked && <StateMark fn={fn} />}
  </>
);

/** Bouton d'une commande du catalogue : nom, icône, aide et repère d'état en viennent ; l'effet vient de `useCommands`. */
export const FnButton: React.FC<FnButtonProps> = ({ id, text, look, grow = false, className, ...face }) => {
  const { ref, fn, action, off, expanded, onClick, onPointerEnter } = useFnAction(id, look);
  const label = text === true ? (action.label ?? fn.name) : text;
  const looks = [!label && styles.square, look && styles[look], fn.state !== 'P' && styles.soon, grow && styles.grow];
  return (
    <CustomTooltip content={titleOf(fn)} description={helpOf(fn, action.off)} inline wrapperStyle={grow ? { flex: 1, minWidth: 0 } : {}}>
      <ApexButton
        ref={ref}
        className={clsx(styles.fn, looks, className)}
        aria-label={fn.name}
        unavailable={off && fn.unavailable}
        aria-disabled={off}
        aria-pressed={action.active}
        {...expanded}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
      >
        <Face id={id} fn={fn} label={label} state={iconStateOf(id, action)} {...face} />
      </ApexButton>
    </CustomTooltip>
  );
};
