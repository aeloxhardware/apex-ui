import React, { useEffect, useRef, useState } from 'react';
import { AxisSidebar } from '@/components/AxisSidebar';
import { CategoriesSidebar } from '@/components/CategoriesSidebar';
import { CornerGlassCircle } from '@/components/CornerGlassCircle';
import { EngineSettingsPanel } from '@/components/EngineSettingsPanel';
import { GCodeConversionCard } from '@/components/GCodeConversionCard';
import { GCodeInfoPanel } from '@/components/GCodeInfoPanel';
import { GCodeLineTypeLegend } from '@/components/GCodeLineTypeLegend';
import { GCodePreviewBar } from '@/components/GCodePreviewBar';
import { GCodeSpeedSelector } from '@/components/GCodeSpeedSelector';
import { ModelingSidebar } from '@/components/ModelingSidebar';
import { ModelStatusBox } from '@/components/ModelStatusBox';
import { PreviewUpperTabs } from '@/components/PreviewUpperTabs';
import { PrinterConfigSidebar } from '@/components/PrinterConfigSidebar';
import type { RibbonFileProps } from '@/components/RibbonFileGroups';
import { Sidebar } from '@/components/Sidebar';
import { SliceSidebar } from '@/components/SliceSidebar';
import { TopRightMenu } from '@/components/TopRightMenu';
import { ViewCube } from '@/components/ViewCube';
import { onApex } from '@/events/apexEvents';
import { useResumeCategory } from '@/hooks/use-resume-category';
import { useRecentProjects } from '@/components/useRecentProjects';
import { exportReason } from '../exportReason';
import { HomeSpace } from '../home/HomeSpace';
import { SHELL_CONTRACT, type ActiveTab, type PrinterChoice, type ShellProps, type SpaceChangeListener } from '../shellTypes';
import { useWindowSize } from '../useWindowSize';

type ModelingMorph = { direction: 'enter' | 'exit'; fromPreview: boolean } | null;
type GCodePreviewState = ShellProps['preview'];

/**
 * Déformation de ModelingSidebar entre la forme de la pilule / des deux panneaux de Prévisualisation et
 * sa forme normale (prop `morph`) : c'est le même élément, déjà affiché avec son contenu réel, qui change
 * de forme. `leavingToModeling` est vrai dès le CLIC vers Modélisation (apex-entering-modeling), pour que le
 * fondu du panneau du bas se voie à travers le rideau qui monte ; `arrivingFromModeling`, du début d'un morph
 * de sortie jusqu'au commit où CategoriesSidebar, remontée, le lit (une seule fois, à son montage).
 */
function useModelingMorphState(isModeling: boolean) {
  const [modelingMorph, setModelingMorph] = useState<ModelingMorph>(null);
  const [leavingToModeling, setLeavingToModeling] = useState(false);
  const [arrivingFromModeling, setArrivingFromModeling] = useState(false);
  // Dispatché par Sidebar.tsx (handleTopTabClick) au tout début du clic vers Modélisation, avant
  // même que le rideau plein écran ne commence à monter.
  useEffect(() => onApex('apex-entering-modeling', () => setLeavingToModeling(true)), []);
  // Une fois CategoriesSidebar démontée par le passage en Modélisation, `leavingToModeling` peut
  // redescendre : prêt (`false`) pour un futur cycle.
  useEffect(() => {
    if (isModeling) setLeavingToModeling(false);
  }, [isModeling]);
  useEffect(() => {
    if (!modelingMorph) setArrivingFromModeling(false);
  }, [modelingMorph]);
  return { modelingMorph, setModelingMorph, leavingToModeling, arrivingFromModeling, setArrivingFromModeling };
}

/** Groupes Projet / Interface / Imprimante du ruban ; le bouton Profils imprimante n'existe qu'en Préparation et Prévisualisation. */
const ribbonFileProps = (
  inPlateSpace: boolean,
  printerConfigOpen: boolean,
  setPrinterConfigOpen: (open: boolean) => void,
  printer: PrinterChoice,
  onSaveProject: () => void,
): RibbonFileProps => ({
  onOpenModel: () => undefined,
  onSaveProject,
  onOpenPrinterConfig: () => setPrinterConfigOpen(!printerConfigOpen),
  showPrinterButton: inPlateSpace,
  printerConfigOpen,
  selectedPrinter: printer.selectedPrinter,
  selectedFilament: printer.selectedFilament,
});

/** Panneaux de Prévisualisation (légende, infos, conversion, vitesse) confiés à CategoriesSidebar. */
const PreviewPanels = {
  upper: (gp: GCodePreviewState) => (
    <PreviewUpperTabs
      coloration={
        <GCodeLineTypeLegend
          fileInfo={gp.fileInfo}
          visibility={gp.lineVisibility}
          onToggle={gp.setLineVisible}
          colorBy={gp.colorBy}
          setColorBy={gp.setColorBy}
          activeColorByScope={gp.activeColorByScope}
          setColorByScope={gp.setColorByScope}
          renderPrecisionBounds={gp.renderPrecisionBounds}
          activeRenderPrecisionMm={gp.activeRenderPrecisionMm}
          setRenderPrecision={gp.setRenderPrecision}
          currentType={gp.fileInfo ? (gp.currentMove?.type ?? null) : null}
        />
      }
    />
  ),
  below: (gp: GCodePreviewState, printerAxes: number | null) => (
    <GCodeConversionCard
      // Un G-code 3 axes ne demande une conversion polaire que pour une machine à axes rotatifs (4 ou 5) :
      // une imprimante 3 axes (ou au nombre d'axes inconnu) l'imprime tel quel, la carte reste cachée.
      source={printerAxes !== null && printerAxes >= 4 ? gp.conversionSource : null}
      conversion={gp.conversion}
      onConvert={gp.convert}
      onHighlightOffPlate={gp.setOffPlateHighlight}
      available={gp.conversionAvailable}
    />
  ),
  lower: (gp: GCodePreviewState) => (
    <GCodeSpeedSelector
      speed={gp.speed}
      setSpeed={gp.setSpeed}
      showNozzle={gp.showNozzle}
      setShowNozzle={gp.setShowNozzle}
      showHeadBody={gp.showHeadBody}
      setShowHeadBody={gp.setShowHeadBody}
      pickingPoint={gp.isPickingPoint}
      onTogglePickPoint={gp.togglePickPoint}
      canPick={!!gp.fileInfo}
    />
  ),
};

interface SpacePanelsProps {
  activeTab: ActiveTab;
  isModeling: boolean;
  modelingMorph: ModelingMorph;
  setModelingMorph: (morph: ModelingMorph) => void;
  activeCategory: string | null;
  setActiveCategory: (category: string | null) => void;
  /** Menu de catégorie à rouvrir au retour de la Prévisualisation (cf. useResumeCategory). */
  resumeCategory: string | null;
  isPrinterConfigOpen: boolean;
  setIsPrinterConfigOpen: (open: boolean) => void;
  isPreviewActive: boolean;
  arrivingFromModeling: boolean;
  leavingToModeling: boolean;
  gcodePreview: GCodePreviewState;
  printer: PrinterChoice;
  onSlice: () => void;
}

/** Panneaux latéraux : soit Modélisation, soit ceux du slicer (Préparation / Prévisualisation). */
const SpacePanels: React.FC<SpacePanelsProps> = ({
  activeTab,
  isModeling,
  modelingMorph,
  setModelingMorph,
  activeCategory,
  setActiveCategory,
  resumeCategory,
  isPrinterConfigOpen,
  setIsPrinterConfigOpen,
  isPreviewActive,
  arrivingFromModeling,
  leavingToModeling,
  gcodePreview,
  printer,
  onSlice,
}) => (
  <>
    {/* Les panneaux slicer et le panneau modélisation s'excluent mutuellement. La bascule se fait
      TOUJOURS dans un seul commit, par un rendu conditionnel simple — jamais via
      AnimatePresence, qui retarde le démontage de l'ancien côté (et en mode 'wait', le
      montage du nouveau) d'au moins une tâche, donc d'au moins une frame peinte. Toute
      l'animation visible est portée ailleurs : la déformation par ModelingSidebar (prop
      `morph`), les fondus par `animate` dès le clic. */}
    {isModeling || modelingMorph?.direction === 'exit' ? (
      <ModelingSidebar morph={modelingMorph ? { ...modelingMorph, onDone: () => setModelingMorph(null) } : undefined} />
    ) : (
      <>
        <CategoriesSidebar
          activeCategory={activeCategory}
          resumeCategory={resumeCategory}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
          }}
          // Remonté à la fin d'un morph de sortie de Modélisation : ce composant doit apparaître
          // directement dans la forme que ModelingSidebar vient de prendre (pilule ou panneaux
          // de Prévisualisation), sans rejouer d'entrée ni de mitose. Ces deux props ne sont lues
          // qu'au montage (figées en interne).
          initialPreviewActive={isPreviewActive}
          arrivingFromModeling={arrivingFromModeling}
          leavingToModeling={leavingToModeling}
          previewUpperContent={PreviewPanels.upper(gcodePreview)}
          previewLowerHeader={<GCodeInfoPanel fileInfo={gcodePreview.fileInfo} />}
          previewBelowContent={PreviewPanels.below(gcodePreview, printer.printerAxes)}
          previewLowerContent={PreviewPanels.lower(gcodePreview)}
        />

        <PrinterConfigSidebar
          isOpen={isPrinterConfigOpen}
          onClose={() => setIsPrinterConfigOpen(false)}
          selectedPrinter={printer.selectedPrinter}
          onSelectPrinter={printer.handleSelectPrinter}
          selectedFilament={printer.selectedFilament}
          onSelectFilament={printer.setSelectedFilament}
        />

        {/* Espace Préparation seulement : réglages propres au slicer non-planaire (valeurs envoyées au moteur). */}
        {activeTab === '3d-view' && !isPreviewActive && <EngineSettingsPanel />}

        <SliceSidebar
          onSlice={onSlice}
          previewExport={
            isPreviewActive
              ? {
                  enabled: gcodePreview.canExport,
                  onExport: gcodePreview.exportGCode,
                  reason: exportReason(gcodePreview),
                }
              : undefined
          }
        />
      </>
    )}
  </>
);

/**
 * Rangée du bas : barre de lecture du G-code (Prévisualisation).
 * Le rideau de transition (z-index 100000) la recouvre : seules les deux barres du haut restent au-dessus.
 */
const BottomBar: React.FC<{
  isPreviewActive: boolean;
  gcodePreview: GCodePreviewState;
}> = ({ isPreviewActive, gcodePreview }) => (
  <>
    <div className="fixed bottom-3 left-3 right-24 z-[1000] flex items-center justify-start gap-3 pointer-events-none">
      <GCodePreviewBar active={isPreviewActive} {...gcodePreview} />
    </div>
    <CornerGlassCircle />
  </>
);

/** Catégorie de réglages ouverte. Dans Préparation, un menu est TOUJOURS ouvert ; le menu Imprimante et la Prévisualisation le ferment, il revient ensuite. */
function useActiveCategory(activeTab: ActiveTab, isPreviewActive: boolean, isPrinterConfigOpen: boolean) {
  const [activeCategory, setActiveCategory] = useState<string | null>('quality');
  const resumeCategory = useResumeCategory(activeCategory, isPreviewActive);
  const lastCategoryRef = useRef('quality');
  if (activeCategory) lastCategoryRef.current = activeCategory;
  useEffect(() => {
    if (activeTab === '3d-view' && !isPreviewActive && !isPrinterConfigOpen && activeCategory === null) {
      setActiveCategory(lastCategoryRef.current);
    }
  }, [activeTab, isPreviewActive, isPrinterConfigOpen, activeCategory]);
  return { activeCategory, setActiveCategory, resumeCategory };
}

/** Rangées du ruban ; à gauche et en bas, les cotes du thème par défaut. */
const HOME_PLACE = { top: 124, right: 0, bottom: 184, left: 336 };

/** L'Accueil commun aux thèmes, sous le ruban. */
const LegacyHome: React.FC = () => {
  const recent = useRecentProjects();
  const { width } = useWindowSize();
  const [folded, setFolded] = useState(false);
  const place = { ...HOME_PLACE, bottom: folded ? 44 : HOME_PLACE.bottom };
  return <HomeSpace recent={recent} place={place} viewWidth={width} band={{ folded, toggle: () => setFolded((f) => !f) }} active />;
};

/**
 * Interface d'avant la refonte, gardée telle quelle le temps que le thème Fidèle soit validé par l'utilisateur
 * (ADR 0009) : chargée à part, choisie dans Paramètres › Affichage.
 */
const LegacyShell: React.FC<ShellProps> = ({ nav, printer, preview, onSlice, onSaveProject }) => {
  const { activeTab, isPreviewActive } = nav;
  const isModeling = activeTab === 'settings';
  const isDev = activeTab === 'developer';
  const isParams = activeTab === 'params' || activeTab === 'home';
  const [isPrinterConfigOpen, setIsPrinterConfigOpen] = useState(false);
  const category = useActiveCategory(activeTab, isPreviewActive, isPrinterConfigOpen);
  const morph = useModelingMorphState(isModeling);
  const { modelingMorph, setModelingMorph, leavingToModeling, arrivingFromModeling, setArrivingFromModeling } = morph;

  /** Vers ou hors de Modélisation : ModelingSidebar joue le morph sous le rideau (cf. son prop `morph`). */
  const onSpaceChange: SpaceChangeListener = (tab, toPreview) => {
    setIsPrinterConfigOpen(false);
    if (tab === 'settings' && !isModeling) {
      setModelingMorph({ direction: 'enter', fromPreview: isPreviewActive });
    } else if (tab !== 'settings' && isModeling) {
      setModelingMorph({ direction: 'exit', fromPreview: toPreview });
      setArrivingFromModeling(true);
    }
  };
  const { spaceChangeRef } = nav;
  useEffect(() => {
    spaceChangeRef.current = onSpaceChange;
    return () => {
      spaceChangeRef.current = null;
    };
  });

  const panelProps: SpacePanelsProps = {
    activeTab,
    isModeling,
    modelingMorph,
    setModelingMorph,
    ...category,
    isPrinterConfigOpen,
    setIsPrinterConfigOpen,
    isPreviewActive,
    arrivingFromModeling,
    leavingToModeling,
    gcodePreview: preview,
    printer,
    onSlice,
  };
  const file = ribbonFileProps(activeTab === '3d-view', isPrinterConfigOpen, setIsPrinterConfigOpen, printer, onSaveProject);

  return (
    <>
      <Sidebar nav={nav} file={file} />
      {activeTab === 'home' && <LegacyHome />}
      {/* Accueil et Paramètres : panneaux montés mais invisibles, retrouvés tels quels au retour. */}
      <div className={isParams ? 'contents invisible' : 'contents'}>
        <TopRightMenu />
        {!isDev && <ModelStatusBox startsInPreview={isPreviewActive} />}
        {!isDev && <AxisSidebar />}
        {/* Porté hors de ce bloc (portail) : ne suit donc pas son invisibilité. */}
        {!isDev && !isParams && <ViewCube isPreview={isPreviewActive} />}
        {!isDev && <SpacePanels {...panelProps} />}
        {!isDev && <BottomBar isPreviewActive={isPreviewActive} gcodePreview={preview} />}
      </div>
    </>
  );
};

export const contract = SHELL_CONTRACT;
export const Shell = LegacyShell;
