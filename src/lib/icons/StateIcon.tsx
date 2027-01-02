import React from 'react';
import { inlineIcon } from './iconFiles';
import './stateIcons.scss';

const KNOWN = new Map<string, ReturnType<typeof inlineIcon>>();

function drawingOf(name: string) {
  const drawing = KNOWN.get(name) ?? inlineIcon(`etats/${name}`);
  KNOWN.set(name, drawing);
  return drawing;
}

/**
 * Icône qui montre un état : un seul dessin (`etats/nom.svg`) dont les pièces (`data-p`) bougent selon `state`
 * (`stateIcons.scss`). Les icônes qui répondent au clic ou au survol (copier, annuler, corbeille) gardent l'état 0.
 */
export const StateIcon: React.FC<{ name: string; state?: number; size?: number }> = ({ name, state = 0, size = 16 }) => {
  const { viewBox, body } = drawingOf(name);
  return (
    <svg
      className="apex-state"
      data-icon={name}
      data-e={state}
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
};
