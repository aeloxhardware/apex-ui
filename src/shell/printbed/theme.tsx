import React, { useEffect, useRef, useState } from 'react';
import { AxisChangeConfirmDialog } from '@/components/AxisChangeConfirmDialog';
import { ModelingSidebar } from '@/components/ModelingSidebar';
import { PrinterConfigSidebar } from '@/components/PrinterConfigSidebar';
import { ToolBoxes } from '@/components/ToolBoxes';
import { useAxisMode } from '@/components/useAxisMode';
import { projectLabel, useRecentProjects } from '@/components/useRecentProjects';
import { useViewCube } from '@/components/useViewCube';
import { AssistantButton } from '../fidele/AssistantButton';
import { RegionsPanel } from '@/components/RegionsPanel';
import { PreviewBand } from '../fidele/band/PreviewBand';
import { buildActions, type CommandContext, type FidelePage, type PanelLayout } from '../fidele/commands';
import { CommandDialogs } from '../fidele/CommandDialogs';
import { HelpBand } from '../fidele/HelpBand';
import { MenuHost } from '../fidele/MenuHost';
import { Page } from '../fidele/Pages';
import { usePlateKeys } from '../fidele/plateKeys';
import { PreviewSheet } from '../fidele/PreviewSheet';
import base from '../fidele/Shell.module.scss';
import { ToolStrip } from '../fidele/ToolStrip';
import { useCommandContext } from '../fidele/useCommandContext';
import { ViewBox } from '../fidele/ViewBox';
import { openRecentProject } from '@/utils/openProjectFile';
import { HomeSpace } from '../home/HomeSpace';
import { SHELL_CONTRACT, type ShellProps } from '../shellTypes';
import { useShellInsets } from '../useShellInsets';
import { useWindowSize } from '../useWindowSize';
import { PRINTBED, printbedInsets } from './metrics';
import { printbedPlate } from './plateArcs';
import styles from './Printbed.module.scss';
import { Drawer, Rail, type DrawerId } from './Rail';
import { TopBar } from './TopBar';

interface PanelsProps {
  shell: ShellProps;
  settings: CommandContext['settings'];
  drawer: { open: DrawerId | null; toggle: (id: DrawerId) => void; close: () => void };
  printers: { open: boolean; close: () => void };
  band: { folded: boolean; toggle: () => void };
}

/** Rail, tiroir et Prévisualisation : tout ce qui accompagne le plateau. */
const PlatePanels: React.FC<PanelsProps> = ({ shell: { nav, printer, preview }, settings, drawer, printers, band }) => {
  if (nav.activeTab === 'settings' || nav.activeTab === 'developer') return null;
  return (
    <>
      <Rail open={drawer.open} onToggle={drawer.toggle} />
      {drawer.open && <Drawer id={drawer.open} settings={settings} onClose={drawer.close} />}
      <div className={base.printerMenu}>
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
          <div className={base.band} data-apex-chrome-panel>
            <PreviewBand preview={preview} folded={band.folded} onToggleFold={band.toggle} />
          </div>
        </>
      )}
    </>
  );
};

/** Vue 3D : boîte de l'outil actif, outils de Modélisation, repère de vue et Assistant. */
const ViewTools: React.FC<{ shell: ShellProps; cube: ReturnType<typeof useViewCube> }> = ({ shell: { nav }, cube }) => {
  const anchor = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={anchor} className={styles.toolAnchor} />
      {nav.current === 'box' && <ToolBoxes tool={nav.tools.activeTool} anchorRef={anchor} />}
      <ToolStrip nav={nav} modelingOnly />
      {nav.activeTab === 'settings' && (
        <div className={`${base.modeling} ${styles.modeling}`}>
          <ModelingSidebar />
        </div>
      )}
      {nav.activeTab !== 'developer' && (
        <div className={styles.cube}>
          <ViewBox cube={cube} below={false} />
        </div>
      )}
      {nav.activeTab !== 'developer' && <AssistantButton />}
    </>
  );
};

/** État propre à la coque : tiroir, bande de lecture, menu Imprimante, page sans espace. */
function usePrintbedState(shell: ShellProps) {
  const space = shell.nav.current;
  const [open, setOpen] = useState<DrawerId | null>(null);
  // La barre de lecture seule, comme sur l'aperçu « Plateau » ; l'ordre d'impression se déplie.
  const [folded, setFolded] = useState(true);
  // À l'Accueil, la bande porte les projets récents : elle est dépliée.
  const [homeFolded, setHomeFolded] = useState(false);
  const [printersOpen, setPrintersOpen] = useState(false);
  const [page, setPage] = useState<FidelePage | null>(null);
  useEffect(() => {
    setPrintersOpen(false);
    setPage(null);
  }, [space]);
  const layout: PanelLayout = {
    leftOpen: open !== null,
    toggleLeft: () => setOpen((now) => (now === null ? 'settings' : null)),
    reset: () => {
      setOpen(null);
      setFolded(true);
      setHomeFolded(false);
    },
    showSettings: () => setOpen('settings'),
  };
  return {
    page,
    setPage,
    layout,
    drawer: { open, toggle: (id: DrawerId) => setOpen((now) => (now === id ? null : id)), close: () => setOpen(null) },
    printers: { open: printersOpen, close: () => setPrintersOpen(false) },
    openPrinters: () => setPrintersOpen((shown) => !shown),
    band: { folded, toggle: () => setFolded((value) => !value) },
    homeBand: { folded: homeFolded, toggle: () => setHomeFolded((value) => !value) },
  };
}

/** Variables de la feuille de style : les cotes n'existent qu'en TypeScript. */
function shellVars(left: number, bottom: number): React.CSSProperties {
  const vars = {
    '--dock-width': `${left}px`,
    '--view-bottom': `${bottom}px`,
    '--pb-top': `${PRINTBED.topBar}px`,
    '--pb-rail': `${PRINTBED.rail}px`,
    '--pb-drawer': `${PRINTBED.drawer}px`,
  };
  return vars as React.CSSProperties;
}

/**
 * Thème « Apex Printbed » (aperçu « Plateau ») : le plateau est le centre de commande. Les outils sont posés autour de
 * lui, les réglages attendent dans un tiroir fermé.
 */
const PrintbedShell: React.FC<ShellProps> = (shell) => {
  const { nav, printer } = shell;
  const state = usePrintbedState(shell);
  const cube = useViewCube();
  const axis = useAxisMode();
  const recent = useRecentProjects();
  const { context, dialog, refresh } = useCommandContext({
    shell,
    cube,
    axis,
    page: state.page,
    setPage: state.setPage,
    openPrinters: state.openPrinters,
    layout: state.layout,
  });
  const actions = buildActions(context);
  usePlateKeys(nav.current, actions, printbedPlate);
  // Accueil et Paramètres recouvrent la vue : elle garde sa dernière taille.
  const covered = nav.activeTab === 'home' || nav.activeTab === 'params';
  const onHome = nav.current === 'home';
  const { width: viewWidth } = useWindowSize();
  const drawerOpen = state.drawer.open !== null;
  const insets = printbedInsets(nav.current, drawerOpen, onHome ? state.homeBand.folded : state.band.folded);
  // L'Accueil recouvre la vue 3D : elle garde la place qu'elle a en Préparation.
  useShellInsets(onHome ? printbedInsets('box', drawerOpen, true) : insets);
  const openMenu = () => {
    refresh();
    recent.reload();
  };
  const recentEntries = recent.projects.map((p) => ({ key: p.path, name: projectLabel(p.name), run: () => openRecentProject(p) }));

  return (
    <MenuHost actions={actions} dynamic={{ 'm.recents': recentEntries }} onOpen={openMenu}>
      <div className={`${base.shell} ${styles.shell}`} data-space={nav.current} style={shellVars(insets.left, insets.bottom)}>
        <div data-apex-intro-hide>
          <TopBar nav={nav} />
        </div>
        <div className={covered ? 'contents invisible' : 'contents'}>
          <PlatePanels shell={shell} settings={context.settings} {...state} />
          <ViewTools shell={shell} cube={cube} />
        </div>
        {onHome && (
          <HomeSpace recent={recent} place={insets} viewWidth={viewWidth} band={state.homeBand} touch active={state.page === null} />
        )}
        {state.page && <Page page={state.page} printer={printer.selectedPrinter} />}
        <HelpBand />
        <AxisChangeConfirmDialog from={axis.axisMode} to={axis.pendingMode} onConfirm={axis.confirmPending} onCancel={axis.cancelPending} />
      </div>
      {dialog}
      <CommandDialogs context={context} />
    </MenuHost>
  );
};

export const contract = SHELL_CONTRACT;
export const Shell = PrintbedShell;
