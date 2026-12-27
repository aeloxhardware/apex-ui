import React, { useEffect, useState } from 'react';
import { openRecent } from '@/components/HomeProjects';
import { ModelingSidebar } from '@/components/ModelingSidebar';
import { PrinterConfigSidebar } from '@/components/PrinterConfigSidebar';
import { useAxisMode } from '@/components/useAxisMode';
import { projectLabel, useRecentProjects } from '@/components/useRecentProjects';
import { useViewCube } from '@/components/useViewCube';
import type { ShellProps } from '../shellTypes';
import { useShellInsets } from '../useShellInsets';
import { AssistantButton } from './AssistantButton';
import { PreviewBand } from './band/PreviewBand';
import { buildActions, type CommandContext, type FidelePage } from './commands';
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

const windowSize = () => ({ width: window.innerWidth, height: window.innerHeight });

function useWindowSize() {
  const [size, setSize] = useState(windowSize);
  useEffect(() => {
    const onResize = () => setSize(windowSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

/** Place des panneaux, avec les tailles réglées à la souris, et les poignées qui les règlent. */
function useDockedPanels(space: ShellProps['nav']['current'], bandFolded: boolean) {
  const view = useWindowSize();
  const { sizes, setSize } = usePanelSizes();
  const insets = fideleInsets(space, view, bandFolded, sizes);
  useShellInsets(insets);
  const resize = (panel: PanelId, size: number | null) =>
    setSize(panel, size === null ? null : clampPanelSize(panel, size, panel === 'dock' ? view.width : view.height));
  const handles = (
    <>
      {insets.left > 0 && <PanelResizer panel="dock" size={insets.left} onResize={(s) => resize('dock', s)} />}
      {space === 'layers' && !bandFolded && (
        <PanelResizer panel="band" size={insets.bottom - METRICS.helpRow} onResize={(s) => resize('band', s)} />
      )}
    </>
  );
  return { insets, handles };
}

interface PlatePanelsProps {
  shell: ShellProps;
  axis: ReturnType<typeof useAxisMode>;
  settings: CommandContext['settings'];
  printers: { open: boolean; close: () => void };
  band: { folded: boolean; toggle: () => void };
}

/** Panneaux de Préparation et Prévisualisation. Montés tant qu'on n'est pas en Modélisation ou dans Dev. */
const PlatePanels: React.FC<PlatePanelsProps> = ({ shell, axis, settings, printers, band }) => {
  const { nav, printer, preview } = shell;
  if (nav.activeTab === 'settings' || nav.activeTab === 'developer') return null;
  return (
    <>
      <SettingsDock axis={axis} scope={settings.scope} level={settings.level} />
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
 * haut, réglages à gauche, aide en bas ; en Prévisualisation, l'analyse à droite et l'ordre d'impression en bas.
 */
const FideleShell: React.FC<ShellProps> = (shell) => {
  const { nav, printer } = shell;
  const space = nav.current;
  const [bandFolded, setBandFolded] = useState(false);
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
  });
  const actions = buildActions(context);
  usePlateKeys(nav.current, actions);
  useEffect(() => {
    setPrintersOpen(false);
    setPage(null);
  }, [space]);
  // Accueil et Paramètres recouvrent la vue : elle garde sa dernière taille, sinon la scène serait recalculée pour rien.
  const covered = nav.activeTab === 'home' || nav.activeTab === 'params';
  const { insets, handles } = useDockedPanels(nav.current, bandFolded);

  const openMenu = () => {
    refresh();
    recent.reload();
  };
  const recentEntries = recent.projects.map((p) => ({ key: p.path, name: projectLabel(p.name), run: () => openRecent(p) }));
  const vars = { '--dock-width': `${insets.left}px`, '--view-bottom': `${insets.bottom}px` } as React.CSSProperties;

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
            axis={axis}
            settings={context.settings}
            printers={{ open: printersOpen, close: () => setPrintersOpen(false) }}
            band={{ folded: bandFolded, toggle: () => setBandFolded((folded) => !folded) }}
          />
          <ViewTools shell={shell} cube={cube} />
          {handles}
        </div>
        {page && <Page page={page} printer={printer.selectedPrinter} />}
        <HelpBand />
      </div>
      {dialog}
    </MenuHost>
  );
};

export const Shell = FideleShell;
