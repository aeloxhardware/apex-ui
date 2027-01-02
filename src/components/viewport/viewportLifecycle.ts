// Issu de la découpe de l'ancien useLayoutEffect de Viewport3D.tsx : le texte des instructions est
// conservé ; les variables partagées entre morceaux passent par `st` (viewportState.ts).
import { onApex } from '@/events/apexEvents';
import { markViewportReady } from '@/utils/viewportReadiness';
import { setupViewportModelStash } from './viewportModelStash';
import { setupViewportHeatField } from './viewportHeatField';
import { setupViewportSliceZoom } from './viewportSliceZoom';
import { setupViewportRegions } from './viewportRegions';
import { setupViewportScan } from './viewportScan';
import { setupViewportSpool } from './viewportSpool';
import { setupViewportTetPreview } from './viewportTetPreview';
import { setupViewportModelEdges } from './viewportModelEdges';
import { setupViewportModelTools } from './viewportModelTools';
import { setupViewportMeasure } from './viewportMeasure';
import { setupViewportRelief } from './viewportRelief';
import { setupViewportSolidTools } from './viewportSolidTools';
import { setupViewportViewModes } from './viewportViewModes';
import type { ViewportState } from './viewportState';

function setupOnRenderPause(st: ViewportState) {
  const { canvas, engine, scene } = st;
  st.renderPaused = false;
  const offRenderPause = onApex('apex-render-pause', ({ paused }) => {
    st.renderPaused = paused;
  });
  scene.onDisposeObservable.addOnce(offRenderPause);

  const handleResize = () => {
    engine.resize();
  };
  window.addEventListener('resize', handleResize);
  // Le conteneur du canvas peut changer de taille sans événement `resize` de la fenêtre
  // (panneaux, changement d'espace, zoom/DPI) : sans cela le tampon de rendu garde l'ancienne
  // taille et l'image apparaît étirée, aplatie ou déformée.
  st.resizeFrame = 0;
  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(st.resizeFrame);
    st.resizeFrame = requestAnimationFrame(() => { if (!scene.isDisposed) engine.resize(); });
  });
  resizeObserver.observe(canvas);
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

  Object.assign(st, { handleResize, resizeObserver });
}

function setupOnShutdown3d(st: ViewportState) {
  const { canvas, engine, engineRef, gizmoManager, gizmoManagerRef, handleResize, hlRef, orcaRotateGizmo, orcaScaleGizmo, renderPipeline, resizeObserver, scene, sceneRef } = st;
  engine.runRenderLoop(() => {
    // Garde-fou : tampon de rendu différent de la taille affichée → on resynchronise.
    if (canvas.clientWidth > 0 && canvas.clientHeight > 0 &&
        (Math.abs(engine.getRenderWidth() - Math.round(canvas.clientWidth * engine.getHardwareScalingLevel() ** -1)) > 2 ||
         Math.abs(engine.getRenderHeight() - Math.round(canvas.clientHeight * engine.getHardwareScalingLevel() ** -1)) > 2)) {
      engine.resize();
    }
    // Rideau opaque (changement d'espace, chargement lourd) : la scène est cachée, son rendu ne ferait
    // que concurrencer sur le thread principal le montage de l'interface et la construction du
    // maillage. Les images du moteur continuent (verre, observateurs de fin d'image).
    // Accueil et Paramètres : la scène reste montée (on la retrouve telle quelle) mais invisible, donc on ne la dessine pas.
    if (!scene.isDisposed && !st.renderPaused && document.documentElement.dataset.apexSceneHidden !== '1') {
      scene.render();
    }
  });

  // Premier rendu complet (shaders compilés) : l'application peut sortir de son écran de démarrage.
  scene.executeWhenReady(() => {
    markViewportReady(true);
    window.dispatchEvent(new Event('apex-viewport-ready'));
  });

  // Fermeture de l'application (src/utils/shutdownSequence.ts) : « close » ferme l'accès au viewport (plus de rendu,
  // plus de gizmo, canevas masqué) ; « purge » libère la scène, le pipeline et le moteur (RAM et vRAM). Le nettoyage
  // du démontage ci-dessous reste valable : il ne repasse pas sur ce qui est déjà libéré (`disposed`).
  st.disposed = false;
  const onShutdown3d = (e: Event) => {
    const phase = (e as CustomEvent<{ phase?: string }>).detail?.phase;
    if (phase === 'close') {
      engine.stopRenderLoop();
      gizmoManager.attachToMesh(null);
      canvas.style.display = 'none';
    } else if (phase === 'purge' && !st.disposed) {
      st.disposed = true;
      markViewportReady(false);
      engine.stopRenderLoop();
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(st.resizeFrame);
      renderPipeline?.dispose();
      orcaRotateGizmo.dispose();
      orcaScaleGizmo.dispose();
      gizmoManager.dispose();
      scene.dispose();
      engine.dispose();
      engineRef.current = null;
      sceneRef.current = null;
      gizmoManagerRef.current = null;
      hlRef.current = null;
    }
  };
  Object.assign(st, { onShutdown3d });
}

function setupLifecyclePart3(st: ViewportState) {
  const { onShutdown3d } = st;
  window.addEventListener('apex-shutdown-3d', onShutdown3d);
}

export function setupViewportLifecycle(st: ViewportState) {
  setupOnRenderPause(st);
  setupOnShutdown3d(st);
  setupLifecyclePart3(st);
  setupViewportTetPreview(st); // animation du maillage tétraédrique pendant le tranchage
  setupViewportSliceZoom(st); // zoom cinématique au lancement du tranchage
  setupViewportHeatField(st); // diffusion de la chaleur sur la surface des modèles (étape « field »)
  setupViewportRegions(st); // régions colorées du dernier tranchage
  setupViewportSpool(st); // bobine de l'AMS lancée sur le plateau
  setupViewportScan(st); // modèles examinés par l'Assistant en promenade
  setupViewportModelTools(st); // diviser, orienter, poser sur une face, cloner, dupliquer la plaque, cadrer
  setupViewportSolidTools(st); // opérations booléennes, simplifier, instances
  setupViewportMeasure(st); // mesurer, assembler
  setupViewportRelief(st); // texte, dessin SVG et image en relief
  setupViewportViewModes(st); // rayons X, surplombs, fil de fer, étiquettes…
  setupViewportModelEdges(st); // arêtes des modèles en noir (bouton du cube de vue)
  // Dernier : les modèles du plateau mis en réserve par le montage précédent reviennent sur une scène complète.
  setupViewportModelStash(st);
}
