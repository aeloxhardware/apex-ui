import { useEffect, useState } from 'react';
import { PAN_PERSPECTIVE_EVENT, readPanPerspective, setPanPerspective } from '@/utils/panPerspectivePrefs';

/** Perspective en translation (Viewport3D) : état, bascule et texte d'aide, communs à tous les thèmes. */
export function usePanPerspective() {
  // Perspective (Viewport3D) : bas = désactivée (vue orthographique, l'image glisse, même angle de vue),
  // haut = activée (vue en perspective, la caméra se déplace).
  const [panPerspective, setPanPerspectiveState] = useState(readPanPerspective);
  // Suit aussi les bascules automatiques (Modélisation : désactivée, autres espaces : activée,
  // cf. modelingSpace.ts) ; l'utilisateur garde la main à tout moment.
  useEffect(() => {
    const onChange = (e: Event) => setPanPerspectiveState(!!(e as CustomEvent<{ enabled: boolean }>).detail?.enabled);
    window.addEventListener(PAN_PERSPECTIVE_EVENT, onChange);
    return () => window.removeEventListener(PAN_PERSPECTIVE_EVENT, onChange);
  }, []);
  const togglePanPerspective = () => setPanPerspective(!panPerspective);
  const tip = {
    title: 'Perspective en translation',
    desc: panPerspective
      ? 'Activée : déplacer la vue (bouton du milieu) déplace la caméra, les objets changent d’angle comme dans la réalité. Cliquer pour la désactiver.'
      : 'Désactivée : vue orthographique, sans perspective. Déplacer la vue (bouton du milieu) fait glisser l’image, la molette change l’échelle vers le curseur, et un plan vu de face ou de côté s’aligne exactement (vu de côté, le plateau n’est qu’un trait). Cliquer pour l’activer.',
  };
  return { panPerspective, togglePanPerspective, tip };
}
