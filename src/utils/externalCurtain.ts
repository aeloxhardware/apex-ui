/**
 * Rideau dessiné par un processus à part (application de bureau, ADR 0016). En navigateur, ou quand ce processus n'est
 * pas en état de servir, `playExternalCurtain` répond faux et la page dessine son propre rideau.
 */
export async function playExternalCurtain(label: string, textDelay: number): Promise<boolean> {
  const bridge = window.apexDesktop?.curtain;
  if (!bridge) return false;
  return bridge.play({ label, textDelay, ...curtainInsets() }).catch(() => false);
}

/**
 * Ce que le rideau laisse visible, comme celui de la page : il couvre la zone de l'interface (`.apex-gpu-frame`, sous la
 * barre de titre, au-dessus des bandeaux) sous les barres du haut d'Apex (`--shell-top`, mesuré dans cette zone).
 */
function curtainInsets() {
  const shellTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--shell-top')) || 0;
  const zone = document.querySelector('.apex-gpu-frame')?.getBoundingClientRect();
  // `offset` : de la zone au rideau ; le dégradé et le texte se placent par rapport à la zone, comme dans la page.
  if (!zone) return { top: shellTop, bottom: 0, offset: shellTop };
  return { top: zone.top + shellTop, bottom: Math.max(0, window.innerHeight - zone.bottom), offset: shellTop };
}

export const hideExternalCurtain = () => window.apexDesktop?.curtain?.out();
