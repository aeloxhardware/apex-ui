import { forwardRef } from 'react';
import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
import { GLYPHS, type ApexGlyphName } from './glyphs';
import { inlineIcon } from './iconFiles';

/** Propriétés communes à toutes les icônes d'Apex : celles d'un `<svg>`, plus la taille (côté, en px). L'épaisseur du trait est celle du dessin. */
interface ApexIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'children' | 'strokeWidth' | 'dangerouslySetInnerHTML'> {
  size?: number | string;
}

export type ApexIconComponent = ForwardRefExoticComponent<ApexIconProps & RefAttributes<SVGSVGElement>>;

/**
 * Fabrique le composant d'une icône : son dessin, le gris à la couleur du texte et l'accent à l'orange d'Apex.
 * La classe `apex-icon-<nom>` sert de repère aux tests de bout en bout.
 */
export function createApexIcon(name: ApexGlyphName): ApexIconComponent {
  const { viewBox, body } = inlineIcon(GLYPHS[name]);
  const Icon = forwardRef<SVGSVGElement, ApexIconProps>(({ size = 24, className, ...rest }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
      className={className ? `apex-icon-${name} ${className}` : `apex-icon-${name}`}
      {...rest}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  ));
  Icon.displayName = `ApexIcon(${name})`;
  return Icon;
}
