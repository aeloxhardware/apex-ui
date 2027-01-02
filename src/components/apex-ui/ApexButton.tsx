import { forwardRef, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';
import { unavailableMark } from '@/utils/availability';
import styles from './ApexButton.module.scss';

export interface ApexButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `ghost` : sans fond (défaut) ; `glass` : verre posé seul sur la scène ; `field` : fond de champ ; `accent` : verre + mise en valeur orange, pour l'action principale (une par écran) ; `danger` : rouge plein, réservé à une action destructrice ; `pane` : remplit toute la case qui le
   * contient (la case donne la forme), actif en ambre sans halo ; `ribbon` : bouton du ruban du haut (icône au-dessus
   * du libellé) ; `tab` : onglet d'espace du ruban (texte seul). */
  variant?: 'ghost' | 'glass' | 'field' | 'accent' | 'danger' | 'pane' | 'ribbon' | 'tab';
  /** Hauteur : 22 (compact), 30 (défaut), 44 (barre d'espaces). */
  size?: 'sm' | 'md' | 'lg';
  /** Bouton carré portant une seule icône (pense à `aria-label`). */
  icon?: boolean;
  /** État actif / choisi : teinte ambre, annoncé aux lecteurs d'écran (`aria-pressed`). */
  active?: boolean;
  /** Pas encore disponible : inactif, et hachuré dans les versions publiques (`utils/availability.ts`). */
  unavailable?: boolean | undefined;
}

/**
 * LE bouton d'Apex. Aucun autre style de bouton n'est écrit ailleurs : on choisit une variante, une taille et, au besoin,
 * l'état `active`. Couleurs, survol, focus clavier et désactivé viennent de `styles/_apex-ui.scss` (ADR 0006).
 */
export const ApexButton = forwardRef<HTMLButtonElement, ApexButtonProps>(
  ({ variant = 'ghost', size = 'md', icon = false, active, unavailable, className, type = 'button', ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-pressed={active}
      aria-disabled={unavailable || undefined}
      data-apex-soon={unavailableMark(unavailable)}
      className={clsx(styles.button, styles[variant], styles[size], icon && styles.icon, active && styles.active, className)}
      {...rest}
    />
  ),
);
ApexButton.displayName = 'ApexButton';
