/**
 * Le viewport 3D est monté dès le démarrage (étape « Ouverture du portail d'accès à l'espace virtuel 3D… » du
 * splash) et reste monté, invisible, sur l'Accueil : `apex-viewport-ready` n'est émis qu'UNE fois. Qui arrive après
 * doit lire cet état au lieu d'attendre un événement qui ne reviendra pas.
 */
let ready = false;

export const markViewportReady = (value: boolean): void => {
  ready = value;
};

export const isViewportReady = (): boolean => ready;
