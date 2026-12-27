import { useEffect, useRef, useState } from 'react';
import { onApex } from '@/events/apexEvents';

const DEFAULT_HELP = "Survolez n'importe quel élément interactif de l'interface pour afficher sa description détaillée en temps réel.";

export interface HelpText {
  /** Nom de l'élément survolé ; vide pour un texte ambiant. */
  title: string;
  desc: string;
}

const AMBIENT_DEFAULT: HelpText = { title: '', desc: DEFAULT_HELP };

/**
 * Texte de la barre d'aide du bas. Un tooltip précis (bouton, `CustomTooltip`, `apex-set-tooltip`) recouvre, le temps du
 * survol, le texte « ambiant » de l'élément non interactif survolé qui porte `data-apex-tooltip` (panneaux…), puis la
 * barre y revient au lieu de retomber sur le texte par défaut.
 */
export function useHelp(): HelpText {
  const [help, setHelp] = useState<HelpText>(AMBIENT_DEFAULT);
  const ambientRef = useRef<string | null>(null);
  /** Un élément précis est survolé : son texte passe avant celui du panneau qui le porte. */
  const preciseRef = useRef(false);
  useEffect(() => {
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest) return;
      const next = target.closest<HTMLElement>('[data-apex-tooltip]')?.dataset.apexTooltip ?? null;
      if (next === ambientRef.current) return;
      ambientRef.current = next;
      if (preciseRef.current) return;
      // Un élément interactif gère lui-même son texte (CustomTooltip, apex-set-tooltip).
      if (target.closest('button, label, input, select, textarea, a, [role="button"]')) return;
      setHelp({ title: '', desc: next ?? DEFAULT_HELP });
    };
    const offSet = onApex('apex-set-tooltip', (d) => {
      preciseRef.current = true;
      setHelp(d);
    });
    const offReset = onApex('apex-reset-tooltip', () => {
      preciseRef.current = false;
      setHelp({ title: '', desc: ambientRef.current ?? DEFAULT_HELP });
    });
    window.addEventListener('mouseover', onMouseOver);
    return () => {
      offSet();
      offReset();
      window.removeEventListener('mouseover', onMouseOver);
    };
  }, []);
  return help;
}

/** Texte seul, sans le nom de l'élément. */
export const useHelpText = (): string => useHelp().desc;
