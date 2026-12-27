import { forwardRef } from 'react';
import type { SVGProps } from 'react';
import { RIBBON_ART, type RibbonIconName } from './ribbonArt';

interface RibbonIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  name: RibbonIconName;
  size?: number | string;
}

/**
 * Icône du ruban du haut : dessin en couleur sur une grille de 48, affiché en grand (décision de l'utilisateur, 2026-12-18).
 * Exception assumée à la règle « une seule couleur » de la charte (§ 7) : les couleurs viennent du dessin, pas du texte.
 */
export const RibbonIcon = forwardRef<SVGSVGElement, RibbonIconProps>(({ name, size = 32, className, ...rest }, ref) => (
  <svg
    ref={ref}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    stroke="none"
    aria-hidden="true"
    className={className ? `apex-icon apex-icon-ribbon-${name} ${className}` : `apex-icon apex-icon-ribbon-${name}`}
    {...rest}
  >
    {RIBBON_ART[name]()}
  </svg>
));
RibbonIcon.displayName = 'RibbonIcon';
