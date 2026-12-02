import React from 'react';
import DigitalStorm from './DigitalStorm';
import GRID_FRAGMENT from './infiniteGrid.frag?raw';
import { useBackground } from '@/utils/backgroundPrefs';

/**
 * Fond de l'Accueil et de Paramètres, au choix (Paramètres › Affichage) : orage numérique ou grille infinie. Un seul passage
 * WebGL plein écran dans les deux cas. `onReady` : l'Accueil annonce ainsi sa première image ; Paramètres n'en a pas besoin.
 */
export const HomeBackground: React.FC<{ onReady?: () => void }> = ({ onReady }) => {
  const kind = useBackground();
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', background: kind === 'grid' ? '#33373f' : '#02040a' }}>
      <DigitalStorm {...(onReady ? { onReady } : {})} {...(kind === 'grid' ? { fragment: GRID_FRAGMENT, animated: false } : {})} />
    </div>
  );
};
