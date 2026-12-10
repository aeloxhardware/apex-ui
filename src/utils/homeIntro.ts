// L'intro du logo d'Accueil ne se joue qu'une fois par lancement d'Apex : revenir sur Accueil ne la rejoue pas.
let played = false;

export const markHomeIntroPlayed = () => {
  played = true;
};

/** Vrai si l'intro est inutile : déjà jouée, ou animations réduites demandées au système. */
export const homeIntroSkipped = () => played || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface ForegroundState {
  /** Hors Electron il n'y a pas de splash : toujours vrai. */
  splashDone: boolean;
  windowFocused: boolean;
  pageVisible: boolean;
}

/** L'intro ne démarre que lorsque le splash est fini et que la fenêtre est au premier plan. */
export const canPlayIntro = ({ splashDone, windowFocused, pageVisible }: ForegroundState) =>
  splashDone && windowFocused && pageVisible;

/** État courant, lu dans la page. */
export function readForegroundState(): ForegroundState {
  const flag = (window as unknown as { __apexSplashDone?: boolean }).__apexSplashDone === true;
  return {
    splashDone: flag || !('apexDesktop' in window),
    windowFocused: document.hasFocus(),
    pageVisible: document.visibilityState === 'visible',
  };
}
