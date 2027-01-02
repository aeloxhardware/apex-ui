"use client";

import React, { useEffect, useState } from 'react';
import { FILAMENT_CHANGED_EVENT, getSelectedFilamentKey } from '@/utils/filamentCatalog';
import { ModelHoverTooltip } from '@/components/ModelHoverTooltip';
import { TextureEditorModal } from '@/components/TextureEditorModal';
import { SliceModal } from '@/components/SliceModal';
import { SlicingProgressPanel } from '@/components/SlicingProgressPanel';
import { sliceController } from '@/utils/sliceController';
import { Viewport3D } from '@/components/Viewport3D';
import { SpaceTransitionOverlay } from '@/components/SpaceTransitionOverlay';
import { ParamsPanel } from '@/components/ParamsPanel';
import { GCodePreview } from '@/components/GCodePreview';
import { DitherOverlay } from '@/components/DitherOverlay';
import { UnlayeredDetectedDialog } from '@/components/UnlayeredDetectedDialog';
import { useGCodePreview } from '@/hooks/use-gcode-preview';
import { AmsPanel } from '@/components/ams/AmsPanel';
import { SpoolOutLayer } from '@/components/ams/SpoolOutLayer';
import { markProjectDirty, saveProjectInteractive } from '@/utils/projectSave';
import { setModelingSpace } from '@/utils/modelingSpace';
import { readProfile } from '@/utils/printerProfiles';
import { setActivePrinterNozzle } from '@/utils/aeolisNozzle';
import { DEFAULT_PRINTER_NAME, DEFAULT_PRINTER_PROFILE, profileAxes } from '@/utils/machineProfile';
import { emitApex, onApex } from '@/events/apexEvents';
import { overThreshold, readPlate, useAssistantSlice } from '@/hooks/useAssistantSlice';
import { ProjectOpenProgress } from '@/components/ProjectOpenProgress';
import type { TabName } from '@/components/sidebarHooks';
import { ShellHost } from '@/shell/ShellHost';
import { useWorkspaceNav } from '@/shell/useWorkspaceNav';
import type { ActiveTab, PrinterChoice } from '@/shell/shellTypes';

/** Imprimante et filament choisis, et nombre d'axes de l'imprimante lu dans son profil. */
function usePrinterSelection(): PrinterChoice {
  const [selectedPrinter, setSelectedPrinter] = useState(DEFAULT_PRINTER_NAME);
  // Nombre d'axes de l'imprimante choisie, lu dans son profil (`apex.axes_count`) ; tant qu'aucune n'est choisie
  // dans le menu, c'est celui du profil par défaut (machineProfile.ts). `null` : profil muet ou « Inconnu ».
  const [printerAxes, setPrinterAxes] = useState<number | null>(() => profileAxes(DEFAULT_PRINTER_PROFILE));
  const handleSelectPrinter = (name: string, path?: string) => {
    setSelectedPrinter(name);
    if (!path) return;
    readProfile(path)
      .then((p) => {
        setPrinterAxes(p.status === 'ok' ? profileAxes(p.data) : null);
        // La buse est propre à l'imprimante : son profil fixe les valeurs de départ des réglages de buse.
        setActivePrinterNozzle(name, p.status === 'ok' ? p.data : null);
      })
      .catch(() => { setPrinterAxes(null); setActivePrinterNozzle(name, null); });
  };
  const [selectedFilament, setSelectedFilament] = useState(() => getSelectedFilamentKey().split('|')[1]);
  useEffect(() => {
    const onChanged = (e: Event) => setSelectedFilament((e as CustomEvent<{ key: string }>).detail.key.split('|')[1]);
    window.addEventListener(FILAMENT_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(FILAMENT_CHANGED_EVENT, onChanged);
  }, []);
  return { selectedPrinter, printerAxes, handleSelectPrinter, selectedFilament, setSelectedFilament };
}

/** État Prévisualisation, par l'événement `apex-preview-toggled`. */
function useSpaceEvents() {
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  useEffect(() => onApex('apex-preview-toggled', ({ active }) => setIsPreviewActive(active)), []);
  return { isPreviewActive };
}

/**
 * Lancement du tranchage : sous le seuil de sécurité de l'algorithme choisi, la demande est exécutée sans
 * confirmation ; au-dessus, la fenêtre « Lancer la découpe » prévient d'abord (slicingMode.ts : triangleSafetyThreshold).
 */
function useSliceFlow() {
  const [isSliceModalOpen, setIsSliceModalOpen] = useState(false);
  const [isSlicingProgressOpen, setIsSlicingProgressOpen] = useState(false);

  const handleConfirmSlice = () => {
    emitApex('apex-slice-all-models');
    setIsSliceModalOpen(false);
    setIsSlicingProgressOpen(true);
    void sliceController.start();
  };

  const assistantSlice = useAssistantSlice(handleConfirmSlice);

  const handleSlice = () => {
    assistantSlice.dismissWarning();
    if (overThreshold(readPlate().triangles)) setIsSliceModalOpen(true);
    else handleConfirmSlice();
  };

  const handleSlicingFinished = () => {
    setIsSlicingProgressOpen(false);
    const file = sliceController.getState().gcodeFile;
    sliceController.reset();
    if (file) {
      markProjectDirty(); // G-code produit : le projet enregistré n'est plus à jour
      emitApex('apex-open-sliced-gcode', { file });
    }
  };

  return {
    isSliceModalOpen, setIsSliceModalOpen, isSlicingProgressOpen, setIsSlicingProgressOpen,
    dismissWarning: assistantSlice.dismissWarning, handleSlice, handleConfirmSlice, handleSlicingFinished,
  };
}

const handleSaveProject = () => void saveProjectInteractive();

/** Place laissée à la vue 3D entre les panneaux fixes du thème (cf. shell/useShellInsets.ts). */
const VIEW_INSETS: React.CSSProperties = {
  paddingTop: 'var(--shell-top, 0px)',
  paddingRight: 'var(--shell-right, 0px)',
  paddingBottom: 'var(--shell-bottom, 0px)',
  paddingLeft: 'var(--shell-left, 0px)',
};

/** Annonce l'espace courant au menu contextuel du viewport et aux styles communs. */
function useAnnounceSpace(activeTab: ActiveTab, isPreviewActive: boolean) {
  // Au changement d'onglet (rideau refermé) : bascule automatique de la perspective en translation.
  useEffect(() => { setModelingSpace(activeTab === 'settings'); }, [activeTab]);
  // Espace courant, lu par le menu contextuel du viewport (cf. shell/contextMenu/dictionary.ts).
  useEffect(() => {
    const names: Partial<Record<ActiveTab, string>> = { home: 'home', settings: 'modeling', developer: 'dev' };
    const space = names[activeTab] ?? (isPreviewActive ? 'preview' : 'preparation');
    emitApex('apex-space-changed', { space });
    // Lu par le style commun des menus déroulants (styles/_dropdown.scss) : filtre clair dans l'Accueil.
    document.documentElement.dataset.apexSpace = space;
  }, [activeTab, isPreviewActive]);
}

/** Fenêtres et infobulles du plateau (hors Accueil et Paramètres). */
const PlateOverlays: React.FC<{
  gcodeName?: string | undefined;
  slice: ReturnType<typeof useSliceFlow>;
}> = ({ gcodeName, slice }) => (
    <>
      <ModelHoverTooltip gcodeName={gcodeName} />
      <TextureEditorModal />
      <SliceModal
        isOpen={slice.isSliceModalOpen}
        onClose={() => slice.setIsSliceModalOpen(false)}
        onConfirm={slice.handleConfirmSlice}
      />
      <SlicingProgressPanel
        isOpen={slice.isSlicingProgressOpen}
        onClose={() => slice.setIsSlicingProgressOpen(false)}
        onFinished={slice.handleSlicingFinished}
      />
    </>
);

/** Zone centrale : le viewport 3D et l'interface du prévisualisateur G-code polaire. */
const ViewportMain: React.FC<{ isPreviewActive: boolean }> = ({ isPreviewActive }) => (
  <main className="flex-1 flex flex-col relative overflow-hidden z-10 bg-transparent">
    <div className="flex-1 w-full h-full">
      <Viewport3D />
    </div>

    {/* Espace Prévisualisation : le tracé lui-même est rendu par Viewport3D, dans la même scène que la
        Préparation. Toujours monté pour conserver le fichier chargé d'un aller-retour à l'autre. */}
    <GCodePreview active={isPreviewActive} />
  </main>
);

/**
 * L'application : l'état du travail, la vue 3D et les fenêtres communes. Tout ce qui les entoure (menus, onglets,
 * panneaux) est un thème, rendu par `ShellHost` à partir de cet état (ADR 0009).
 */
const Index = () => {
  // L'application s'ouvre sur l'Accueil (espace sans 3D) ; la scène ne se dessine qu'en le quittant.
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const printer = usePrinterSelection();
  const { isPreviewActive } = useSpaceEvents();
  const isParams = activeTab === 'params' || activeTab === 'home';
  // Appelé ici (et non dans GCodePreview) : la lecture du G-code est pilotée par les panneaux du thème.
  const gcodePreview = useGCodePreview(isPreviewActive, isParams);
  const slice = useSliceFlow();

  const handleTabChange = (tab: TabName) => {
    setActiveTab(tab === 'box' ? '3d-view' : tab);
    if (tab === 'params' || tab === 'home') {
      slice.setIsSliceModalOpen(false);
      slice.dismissWarning();
      // Tranchage en cours : le panneau reste ouvert (masqué ici), avec son bouton d'interruption.
      if (sliceController.getState().phase !== 'running') slice.setIsSlicingProgressOpen(false);
    }
  };
  const nav = useWorkspaceNav(activeTab, handleTabChange);
  useAnnounceSpace(activeTab, isPreviewActive);
  // Paramètres et Accueil : le plateau (Viewport3D compris) reste MONTÉ mais invisible et inerte, et la
  // scène ne se dessine plus. Passer d'un espace à l'autre n'est pas changer de logiciel : au retour, le plateau,
  // les modèles, le G-code, les menus ouverts et la caméra sont exactement comme on les a laissés.
  useEffect(() => {
    document.documentElement.dataset.apexSceneHidden = isParams ? '1' : '0';
  }, [isParams]);
  const isDev = activeTab === 'developer'; // Dev : seuls viewport, onglets, barre d'aide et avis GPU restent

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden select-none relative"
      style={{ backgroundColor: '#33373f' }}
    >
      <DitherOverlay />
      <ProjectOpenProgress />
      {!isDev && (
        <div className={isParams ? 'contents invisible' : 'contents'}>
          <PlateOverlays gcodeName={gcodePreview.fileInfo?.name} slice={slice} />
        </div>
      )}

      <ShellHost
        nav={nav}
        printer={printer}
        preview={gcodePreview}
        onSlice={slice.handleSlice}
        onSaveProject={handleSaveProject}
      />

      {/* Le changement d'espace est masqué par le rideau (SpaceTransitionOverlay) : aucune animation d'entrée ou de
          sortie ici. Le bloc reste monté en Accueil et Paramètres (invisible, inerte). Il remplit la colonne : sans
          cela, `main` (flex-1) n'a plus de parent flex, sa hauteur devient celle de son contenu, et le canevas 3D
          prend la hauteur intrinsèque de son tampon au lieu de celle de la fenêtre (bande vide en bas de l'écran). */}
      <div
        className={isParams ? 'flex-1 min-h-0 flex flex-col invisible pointer-events-none' : 'flex-1 min-h-0 flex flex-col'}
        style={VIEW_INSETS}
      >
        <ViewportMain isPreviewActive={isPreviewActive} />
      </div>

      {activeTab === 'params' && <ParamsPanel />}
      {isDev && <AmsPanel />}
      <SpoolOutLayer />

      {/* Rideau plein écran commun à tous les changements d'espace : monté en permanence, sinon il disparaîtrait
          pendant la transition qu'il est justement censé masquer. */}
      <SpaceTransitionOverlay />
      <UnlayeredDetectedDialog fileInfo={gcodePreview.fileInfo} loading={gcodePreview.isLoading} active={isPreviewActive} />
    </div>
  );
};

export default Index;
