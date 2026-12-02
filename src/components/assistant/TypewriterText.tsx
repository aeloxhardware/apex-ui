import React, { useMemo } from 'react';
import clsx from 'clsx';
import { usePrefersReducedMotion, useTypewriter } from '@/hooks/useTypewriter';
import styles from './TypewriterText.module.scss';

interface TypewriterTextProps {
  text: string;
  /** Débit d'écriture mesuré du modèle (caractères par seconde) : règle la vitesse d'apparition. */
  charsPerS: number;
  /** La réponse est terminée : plus rien n'arrivera, le curseur « _ » disparaît une fois tout affiché. */
  done: boolean;
  className?: string;
}

/**
 * Texte de l'Assistant qui apparaît caractère par caractère, chaque caractère avec un petit fondu (CSS), suivi d'un
 * curseur « _ » tant que l'écriture dure. Les lecteurs d'écran reçoivent le texte complet, sans animation.
 */
export const TypewriterText: React.FC<TypewriterTextProps> = ({ text, charsPerS, done, className }) => {
  const glyphs = useMemo(() => Array.from(text), [text]);
  const reduced = usePrefersReducedMotion();
  const { shown, finished } = useTypewriter(glyphs.length, charsPerS, done, reduced);
  return (
    <span className={clsx(styles.text, className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {glyphs.slice(0, shown).map((glyph, i) => (
          <span key={i} className={styles.glyph}>
            {glyph}
          </span>
        ))}
        {!finished && <span className={styles.cursor}>_</span>}
      </span>
    </span>
  );
};
