import { AnimatePresence, MotionConfig } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import { ModelingSidebar } from '@/components/ModelingSidebar';
import { PrinterConfigSidebar } from '@/components/PrinterConfigSidebar';
import { useAxisMode } from '@/components/useAxisMode';
import { projectLabel, useRecentProjects } from '@/components/useRecentProjects';
import { usePreviewTab } from '@/components/PreviewUpperTabs';
import { useViewCube } from '@/components/useViewCube';
import { openRecentProject } from '@/utils/openProjectFile';
import { HomeSpace } from '../home/HomeSpace';
import type { ShellProps } from '../shellTypes';
import { useShellInsets } from '../useShellInsets';
import { useWindowSize } from '../useWindowSize';
import { AxisChangeConfirmDialog } from '@/components/AxisChangeConfirmDialog';
import { AssistantButton } from './AssistantButton';
import { RegionsPanel } from '@/components/RegionsPanel';
import { PreviewBand } from './band/PreviewBand';
import { buildActions, type CommandContext, type FidelePage, type PanelLayout } from './commands';
import { CommandDialogs } from './CommandDialogs';
import { HelpBand } from './HelpBand';
import { MenuHost } from './MenuHost';
import { fideleInsets, METRICS } from './metrics';
import { PanelResizer } from './PanelResizer';
import { clampPanelSize, usePanelSizes, type PanelId } from './panelSizes';
import { Page } from './Pages';
import { usePlateKeys } from './plateKeys';
import { PreviewSheet } from './PreviewSheet';
import { SettingsDock } from './SettingsDock';
import styles from './Shell.module.scss';
import { ToolStrip } from './ToolStrip';
import { MenuRow, TabsRow } from './TopBars';
import { useCommandContext } from './useCommandContext';
import { ViewBox } from './ViewBox';

/**
 * Panneau de gauche replié ou non. En Édition, il se rétracte de lui-même pour laisser la place au panneau de droite ;
 * le rouvrir là (menu) ne vaut que le temps de l'Édition, et le réglage d'avant revient en la quittant.
 */
function useDockFold(editing: boolean) {
  const [folded, setFolded] = useState(false);
  const [shownInEdit, setShownInEdit] = useState(false);
  useEffect(() => {
    if (!editing) setShownInEdit(false);
  }, [editing]);
  return {
    folded: editing ? !shownInEdit : folded,
    toggle: () => (editing ? setShownInEdit((shown) => !shown) : setFolded((value) => !value)),
    show: () => (editing ? setShownInEdit(true) : setFolded(false)),
    reset: () => {
      setShownInEdit(false);
      setFolded(false);
    },
  };
}

/** Place des panneaux, avec les tailles réglées à la souris, et les poignées qui les règlent. */
function useDockedPanels(space: ShellProps['nav']['current']) {
  const [bandFolded, setBandFolded] = useState(false);
  const tab = usePreviewTab();
  const dock = useDockFold(space === 'layers' && tab === 'edition');
  const view = useWindowSize();
  const { sizes, setSize } = usePanelSizes();
  // L'Accueil garde sa colonne de gauche : ce n'est pas le panneau des réglages.
  const place = (tab: typeof space) => {
    const insets = fideleInsets(tab, view, bandFolded, sizes);
    return dock.folded && (tab === 'box' || tab === 'layers') ? { ...insets, left: 0 } : insets;
  };
  const insets = place(space);
  // L'Accueil recouvre la vue 3D : elle garde la place qu'elle a en Préparation, sinon la scène serait recalculée pour rien.
  useShellInsets(space === 'home' ? place('box') : insets);
  const resize = (panel: PanelId, size: number | null) =>
    setSize(panel, size === null ? null : clampPanelSize(panel, size, panel === 'dock' ? view.width : view.height));
  const handles = (
    <>
      {insets.left > 0 && <PanelResizer panel="dock" size={insets.left} onResize={(s) => resize('dock', s)} />}
      {(space === 'layers' || space === 'home') && !bandFolded && (
        <PanelResizer panel="band" size={insets.bottom - METRICS.helpRow} onResize={(s) => resize('band', s)} />
      )}
    </>
  );
  const layout: PanelLayout = {
    leftOpen: !dock.folded,
    toggleLeft: dock.toggle,
    reset: () => {
      dock.reset();
      setBandFolded(false);
      setSize('dock', null);
      setSize('band', null);
    },
    showSettings: dock.show,
  };
  const band = { folded: bandFolded, toggle: () => setBandFolded((folded) => !folded) };
  // Largeur du panneau même rétracté : il la garde pendant qu'il glisse hors de l'écran.
  const dockWidth = fideleInsets(space, view, bandFolded, sizes).left;
  return { insets, dockWidth, handles, viewWidth: view.width, layout, band };
}

interface PlatePanelsProps {
  shell: ShellProps;
  dockOpen: boolean;
  settings: CommandContext['settings'];
  printers: { open: boolean; close: () => void };
  band: { folded: boolean; toggle: () => void };
}

/** Panneaux de Préparation et Prévisualisation. Montés tant qu'on n'est pas en Modélisation ou dans Dev. */
const PlatePanels: React.FC<PlatePanelsProps> = ({ shell, dockOpen, settings, printers, band }) => {
  const { nav, printer, preview } = shell;
  if (nav.activeTab === 'settings' || nav.activeTab === 'developer') return null;
  return (
    <>
      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>
          {dockOpen && <SettingsDock key="dock" scope={settings.scope} level={settings.level} axesLevel={settings.axesLevel} />}
        </AnimatePresence>
      </MotionConfig>
      {/* Le menu Imprimante se place lui-même dans la fenêtre : cette boîte le décale au bord du panneau. */}
      <div className={styles.printerMenu}>
        <PrinterConfigSidebar
          isOpen={printers.open}
          onClose={printers.close}
          selectedPrinter={printer.selectedPrinter}
          onSelectPrinter={printer.handleSelectPrinter}
          selectedFilament={printer.selectedFilament}
          onSelectFilament={printer.setSelectedFilament}
        />
      </div>
      {nav.current === 'layers' && (
        <>
          <PreviewSheet preview={preview} printer={printer} bandFolded={band.folded} />
          <RegionsPanel />
          <div className={styles.band} data-apex-chrome-panel>
            <PreviewBand preview={preview} folded={band.folded} onToggleFold={band.toggle} />
          </div>
        </>
      )}
    </>
  );
};

const ViewTools: React.FC<{ shell: ShellProps; cube: ReturnType<typeof useViewCube> }> = ({ shell: { nav }, cube }) => (
  <>
    <ToolStrip nav={nav} />
    {nav.activeTab === 'settings' && (
      <div className={styles.modeling}>
        <ModelingSidebar />
      </div>
    )}
    {nav.activeTab !== 'developer' && <ViewBox cube={cube} below={nav.current !== 'layers'} />}
    {nav.activeTab !== 'developer' && <AssistantButton />}
  </>
);

/**
 * Thème Fidèle (par défaut) : tout est à une place fixe autour de la vue 3D, qui garde le reste. Menus et espaces en
 * haut, réglages à gauche, aide en bas ; en Prévisualisation, l'analyse à droite et l'ordre d'impression en bas. L'Accueil
 * reprend ces places : identité à gauche, remerciements à droite, projets récents en bas.
 */
const FideleShell: React.FC<ShellProps> = (shell) => {
  const { nav, printer } = shell;
  const space = nav.current;
  const { insets, dockWidth, handles, viewWidth, layout, band } = useDockedPanels(space);
  const [printersOpen, setPrintersOpen] = useState(false);
  const [page, setPage] = useState<FidelePage | null>(null);
  const cube = useViewCube();
  const axis = useAxisMode();
  const recent = useRecentProjects();
  const { context, dialog, refresh } = useCommandContext({
    shell,
    cube,
    axis,
    page,
    setPage,
    openPrinters: () => setPrintersOpen((open) => !open),
    layout,
  });
  const actions = buildActions(context);
  usePlateKeys(nav.current, actions);
  useEffect(() => {
    setPrintersOpen(false);
    setPage(null);
  }, [space]);
  // Accueil et Paramètres recouvrent la vue : elle garde sa dernière taille, sinon la scène serait recalculée pour rien.
  const covered = nav.activeTab === 'home' || nav.activeTab === 'params';

  const openMenu = () => {
    refresh();
    recent.reload();
  };
  const recentEntries = recent.projects.map((p) => ({ key: p.path, name: projectLabel(p.name), run: () => openRecentProject(p) }));
  const vars = {
    '--dock-width': `${insets.left}px`,
    '--dock-open-width': `${dockWidth}px`,
    '--view-bottom': `${insets.bottom}px`,
  } as React.CSSProperties;

  return (
    <MenuHost actions={actions} dynamic={{ 'm.recents': recentEntries }} onOpen={openMenu}>
      <div className={styles.shell} data-space={nav.current} style={vars}>
        <div data-apex-intro-hide>
          <MenuRow />
          <TabsRow inPreview={nav.current === 'layers'} />
        </div>
        <div className={covered ? 'contents invisible' : 'contents'}>
          <PlatePanels
            shell={shell}
            dockOpen={layout.leftOpen}
            settings={context.settings}
            printers={{ open: printersOpen, close: () => setPrintersOpen(false) }}
            band={band}
          />
          <ViewTools shell={shell} cube={cube} />
        </div>
        {space === 'home' && <HomeSpace recent={recent} place={insets} viewWidth={viewWidth} band={band} active={page === null} />}
        {nav.activeTab !== 'params' && (
          <div className="contents" data-apex-intro-hide>
            {handles}
          </div>
        )}
        {page && <Page page={page} printer={printer.selectedPrinter} />}
        <HelpBand />
        <AxisChangeConfirmDialog from={axis.axisMode} to={axis.pendingMode} onConfirm={axis.confirmPending} onCancel={axis.cancelPending} />
      </div>
      {dialog}
      <CommandDialogs context={context} />
    </MenuHost>
  );
};

export const Shell = FideleShell;
