/*
 * L'animation « goutte » (effet gooey : filtre SVG flou + matrice de contraste, pastilles qui se résorbent et naissent) est
 * adaptée du composant « Liquid Toggle » de deepaksslibra, publié sur 21st.dev sous licence MIT :
 * https://21st.dev/@deepaksslibra/components/liquid-toggle/liquid-toggle
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
 * rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
 * persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
 * Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 * WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
 * OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';
import styles from './ApexToggle.module.scss';

export interface ApexToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Posé seul sur la scène : verre au lieu du fond de champ. */
  glass?: boolean;
  /** Gélule verticale (pastille qui monte quand il est actif). */
  vertical?: boolean;
}

const GOO_MS = 700;
// Contraste « goutte » (gain 18 sur l'alpha) ; en fin de course il retombe à l'identité, avec le flou, pour que le filtre
// retiré ne change rien (ni saut, ni crénelage des bords).
const GOO_MATRIX = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7';
const MASK_MATRIX = '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 -0.35 0 1';
const MASK_NEUTRAL = '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0 1';
const IDENTITY_MATRIX = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0';

/** Vrai pendant l'animation « goutte » qui suit un changement d'état (pas au premier rendu). */
function useGooAnimating(checked: boolean): boolean {
  const [animating, setAnimating] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    setAnimating(true);
    const timer = window.setTimeout(() => setAnimating(false), GOO_MS);
    return () => window.clearTimeout(timer);
  }, [checked]);
  return animating;
}

/** L'interrupteur d'Apex (marche / arrêt). Pour une case à cocher dans une liste, voir `ApexCheckbox`. */
export const ApexToggle = forwardRef<HTMLButtonElement, ApexToggleProps>(
  ({ checked, onChange, glass, vertical, className, ...rest }, ref) => {
    const animating = useGooAnimating(checked);
    const defs = useRef<SVGSVGElement>(null);
    // Flou, contraste et masque retombent à neutre en fin de course : retirer le filtre d'un coup faisait « sauter » la pastille.
    useEffect(() => {
      if (!animating) return;
      defs.current?.querySelectorAll('animate').forEach((a) => (a as SVGAnimateElement).beginElement());
    }, [animating]);
    const gooId = `apex-goo-${useId().replace(/:/g, '')}`;
    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        className={clsx(styles.toggle, glass && styles.glass, vertical && styles.vertical, checked && styles.on, className)}
        onClick={() => onChange(!checked)}
        {...rest}
      >
        <svg ref={defs} className={styles.gooDefs} aria-hidden="true" focusable="false">
          <filter id={gooId} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="blur">
              <animate
                attributeName="stdDeviation"
                values="1.5;1.5;0"
                keyTimes="0;0.7;1"
                dur={`${GOO_MS}ms`}
                begin="indefinite"
                fill="freeze"
              />
            </feGaussianBlur>
            <feColorMatrix in="blur" mode="matrix" values={GOO_MATRIX} result="goo">
              <animate
                attributeName="values"
                values={`${GOO_MATRIX};${GOO_MATRIX};${IDENTITY_MATRIX}`}
                keyTimes="0;0.7;1"
                dur={`${GOO_MS}ms`}
                begin="indefinite"
                fill="freeze"
              />
            </feColorMatrix>
            <feComposite in="SourceGraphic" in2="goo" operator="atop" result="shape" />
            {/* Le contraste rend la pastille d'arrêt (blanc à 65 %) opaque : on lui rend sa transparence. Le masque a pour alpha
            1 − 0,35·bleu (0,65 pour le blanc, ≈ 1 pour l'ambre) et se multiplie à la forme, pour ne rien teinter hors d'elle. */}
            <feColorMatrix in="shape" mode="matrix" values={MASK_MATRIX} result="mask">
              <animate
                attributeName="values"
                values={`${MASK_MATRIX};${MASK_MATRIX};${MASK_NEUTRAL}`}
                keyTimes="0;0.7;1"
                dur={`${GOO_MS}ms`}
                begin="indefinite"
                fill="freeze"
              />
            </feColorMatrix>
            <feComposite in="shape" in2="mask" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" />
          </filter>
        </svg>
        <span className={styles.goo} style={animating ? { filter: `url(#${gooId})` } : undefined}>
          <span className={clsx(styles.knob, styles.knobOff)} />
          <span className={clsx(styles.knob, styles.knobOn)} />
          {animating && checked && <span className={styles.drop} />}
        </span>
      </button>
    );
  },
);
ApexToggle.displayName = 'ApexToggle';
