import clsx from 'clsx';
import React, { useEffect, useState } from 'react';
import { ApexTextField } from '@/components/apex-ui';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { Search } from '@/lib/icons';
import menu from '../fidele/Menu.module.scss';
import { APPEARANCE } from './dictionary';
import { searchOf } from './layouts';
import { AppearanceButton } from './MenuAppearance';
import { MenuGroups } from './MenuGroups';
import { useMenuPlace, type MenuViewProps } from './menuView';
import styles from './ContextMenu.module.scss';

const PLACEHOLDER = 'Chercher une commande';

/** Entrée lance la première commande trouvée qui peut agir. */
function onEnter(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== 'Enter') return;
  e.currentTarget
    .closest('[role="menu"]')
    ?.querySelector<HTMLButtonElement>(`.${styles.results} [role="menuitem"]:not([aria-disabled="true"])`)
    ?.click();
}

/** Menu 4 (« Recherche ») : toutes les commandes, famille par famille, filtrées par ce que l'on tape. */
export const SearchMenu: React.FC<MenuViewProps> = ({ families, at, view, opened, open, appearance, touch }) => {
  const { ref, style, placed } = useMenuPlace(at, view);
  const [text, setText] = useState('');
  // Le menu est invisible tant qu'il n'est pas placé, et un champ invisible ne prend pas le curseur (`autoFocus` est perdu).
  useEffect(() => {
    if (placed && !touch) ref.current?.querySelector('input')?.focus();
  }, [placed, touch, ref]);
  const look = opened === APPEARANCE.id;
  const sections = searchOf(families, text);
  return (
    <div ref={ref} className={clsx(menu.menu, styles.search, placed && menu.unfold)} role="menu" style={style} data-apex-chrome-panel>
      <div className={styles.field} {...bottomTip(PLACEHOLDER, 'Tapez une partie du nom ; Entrée lance la première commande trouvée.')}>
        <Search size={16} aria-hidden />
        <ApexTextField
          placeholder={PLACEHOLDER}
          aria-label={PLACEHOLDER}
          value={text}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setText(e.target.value);
            open(null);
          }}
          onKeyDown={onEnter}
        />
      </div>
      <div className={clsx(menu.list, styles.results)}>
        {look && appearance}
        {!look &&
          sections.map((family) => (
            <section key={family.id} aria-label={family.name}>
              <div className={styles.section}>{family.name}</div>
              <MenuGroups groups={family.groups} query={text} />
            </section>
          ))}
        {!look && sections.length === 0 && <div className={menu.empty}>Aucune commande ne correspond.</div>}
      </div>
      <div className={styles.foot}>
        <AppearanceButton open={look} onClick={() => open(look ? null : APPEARANCE.id)} />
      </div>
    </div>
  );
};
