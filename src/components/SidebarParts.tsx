import React from 'react';
import { MousePointer2 } from '@/lib/icons';
import { RibbonIcon } from '@/lib/icons/ribbonIcons';
import styles from './Sidebar.module.scss';
import { CustomTooltip } from './CustomTooltip';
import { ArrangeMenu } from './ArrangeMenu';
import { PREVIEW_TABS, setPreviewTab } from './PreviewUpperTabs';
import { APP_TAGLINE } from '@/utils/devModePrefs';
import { TOOL_LABELS } from './sidebarData';
import { CUT_TOOL_TIP } from '@/utils/cutTooltips';
import type { SidebarTool, TabName } from './sidebarHooks';
import { ProjectTitle } from './ProjectTitle';
import { RibbonButton, RibbonGroup } from './RibbonParts';
import { ApexButton } from './apex-ui';
import { emitApex } from '@/events/apexEvents';

interface TopTabsProps {
  activeTab: TabName | '3d-view';
  isPreviewActive: boolean;
  onTabClick: (tab: TabName) => void;
  onLayerClick: () => void;
}

export interface TabDef {
  key: TabName | 'layers';
  label: string;
  title: string;
  description: string;
}

export const TABS: TabDef[] = [
  {
    key: 'box',
    label: 'Préparation',
    title: 'Vue 3D Perspective',
    description: "Basculez sur l'espace de travail principal pour inspecter et manipuler vos modèles sur le plateau d'impression.",
  },
  {
    key: 'layers',
    label: 'Prévisualisation',
    title: 'Prévisualisation',
    description: 'Visualisez le parcours de la buse et ajustez différents paramètres si cela ne vous convient pas.',
  },
  {
    key: 'settings',
    label: 'Modélisation',
    title: 'Modélisation',
    description: 'Accédez aux outils de modélisation et de préparation de votre modèle.',
  },
  {
    key: 'developer',
    label: 'Dev',
    title: 'Console Développeur',
    description: 'Inspectez les flux G-code générés en temps réel et les journaux de diagnostic système.',
  },
  {
    key: 'params',
    label: 'Paramètres',
    title: 'Paramètres',
    description: "Réglages généraux de l'application, sans le viewport 3D.",
  },
];

/** Onglet de l'espace affiché ; Prévisualisation est un sous-mode de Préparation (activeTab '3d-view'). */
function currentTab(activeTab: TabName | '3d-view', isPreviewActive: boolean): TabName | 'layers' {
  if (isPreviewActive) return 'layers';
  return activeTab === '3d-view' ? 'box' : activeTab;
}

/** Rangée d'onglets du ruban : logo (Accueil), espaces de travail, chemin du projet à droite. */
export const TopTabs: React.FC<TopTabsProps> = ({ activeTab, isPreviewActive, onTabClick, onLayerClick }) => {
  const current = currentTab(activeTab, isPreviewActive);
  return (
    <div
      className={styles.tabRow}
      data-apex-tooltip="Barre d'onglets des espaces de travail d'Apex Studio : cliquez un onglet pour changer d'espace."
    >
      <CustomTooltip content="Apex Studio" description={APP_TAGLINE} inline>
        <ApexButton variant="tab" active={current === 'home'} onClick={() => onTabClick('home')} aria-label="Accueil">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Logo" className={styles.logoImg} />
        </ApexButton>
      </CustomTooltip>
      <div className={styles.tabSeparator} />
      {TABS.map((tab) => (
        <CustomTooltip key={tab.key} content={tab.title} description={tab.description} inline>
          <ApexButton
            variant="tab"
            active={current === tab.key}
            onClick={() => (tab.key === 'layers' ? onLayerClick() : onTabClick(tab.key))}
          >
            {tab.label}
          </ApexButton>
        </CustomTooltip>
      ))}
      <ProjectTitle />
    </div>
  );
};

type SlicerTool = 'select' | 'move' | 'rotate' | 'scale' | 'texture' | 'cut';

interface SlicerGroupsProps {
  /** Outil actif ; null quand le menu d'auto-disposition (outil exclusif lui aussi) est ouvert. */
  activeTool: SidebarTool | null;
  onToolClick: (tool: SlicerTool) => void;
  onUploadClick: () => void;
  arrangeOpen: boolean;
  onArrangeOpenChange: (open: boolean) => void;
}

const TOOL_TIPS: Record<Exclude<SlicerTool, 'cut'>, { title: string; description: string }> = {
  select: {
    title: 'Outil de Sélection',
    description: "Cliquez sur n'importe quel modèle 3D sur le plateau pour le sélectionner et afficher ses propriétés.",
  },
  move: {
    title: 'Outil de Déplacement (Move - M)',
    description: "Affichez les gizmos directionnels pour repositionner précisément l'objet sur le plateau d'impression. (Raccourci : M)",
  },
  rotate: {
    title: 'Outil de Rotation (Rotate - R)',
    description: 'Faites pivoter le modèle selon les axes X, Y et Z pour optimiser son orientation de contact. (Raccourci : R)',
  },
  scale: {
    title: "Outil de Mise à l'échelle (Scale - S)",
    description: "Modifiez la taille et les proportions du modèle 3D sur le plateau d'impression. (Raccourci : S)",
  },
  texture: {
    title: 'Outil Texture & Matériau (Texture - T)',
    description: 'Sélectionnez et éditez les textures et propriétés de matériaux du modèle actif. (Raccourci : T)',
  },
};

const TOOL_ICONS: Record<SlicerTool, (active: boolean) => React.ReactNode> = {
  select: () => <MousePointer2 size={20} />,
  move: () => <RibbonIcon name="move" />,
  rotate: () => <RibbonIcon name="rotate" />,
  scale: () => <RibbonIcon name="scale" />,
  texture: () => <RibbonIcon name="texture" />,
  cut: () => <RibbonIcon name="cut" />,
};

// Sélection retirée du ruban à la demande de l'utilisateur (2026-12-18) : l'outil existe toujours, sans bouton.
const MANIPULATION_TOOLS: SlicerTool[] = ['move', 'rotate', 'scale', 'texture', 'cut'];

const toolTip = (tool: SlicerTool) => (tool === 'cut' ? { title: CUT_TOOL_TIP.title, description: CUT_TOOL_TIP.desc } : TOOL_TIPS[tool]);

/** Groupes du ruban propres à Préparation : ajout de modèles, manipulation, disposition, vue. */
export const SlicerGroups: React.FC<SlicerGroupsProps> = ({ activeTool, onToolClick, onUploadClick, arrangeOpen, onArrangeOpenChange }) => (
  <>
    <RibbonGroup label="Ajouter">
      <RibbonButton
        icon={<RibbonIcon name="import" />}
        label="Importer"
        title="Importer un Modèle 3D (.stl, .glb, .gltf)"
        description="Ouvrez le sélecteur de fichiers pour charger un nouveau fichier 3D avec textures sur le plateau."
        onClick={onUploadClick}
      />
    </RibbonGroup>
    <RibbonGroup label="Manipuler">
      {MANIPULATION_TOOLS.map((tool) => (
        <RibbonButton
          key={tool}
          icon={TOOL_ICONS[tool](activeTool === tool)}
          label={TOOL_LABELS[tool]}
          {...toolTip(tool)}
          active={activeTool === tool}
          onClick={() => onToolClick(tool)}
        />
      ))}
    </RibbonGroup>
    <RibbonGroup label="Plateau">
      <ArrangeMenu open={arrangeOpen} onOpenChange={onArrangeOpenChange} />
    </RibbonGroup>
    <RibbonGroup label="Vue">
      <RibbonButton
        icon={<RibbonIcon name="camera" />}
        label="Caméra"
        title="Réinitialiser la Caméra"
        description="Remettez la caméra dans sa position isométrique par défaut face au plateau."
        onClick={() => emitApex('apex-reset-camera')}
      />
    </RibbonGroup>
  </>
);

/** Prévisualisation : boutons qui basculent le contenu du panneau du haut (cf. PreviewUpperTabs). */
export const PreviewGroup: React.FC<{ previewTab: string }> = ({ previewTab }) => (
  <RibbonGroup label="Panneau">
    {PREVIEW_TABS.map((t) => (
      <RibbonButton
        key={t.id}
        icon={t.icon}
        label={t.label}
        title={t.label}
        description={t.description}
        active={previewTab === t.id}
        onClick={() => setPreviewTab(t.id)}
      />
    ))}
  </RibbonGroup>
);
