import React from 'react';
import { DEFAULT_PRINTER_NAME } from '@/utils/machineProfile';
import { RibbonIcon } from '@/lib/icons/ribbonIcons';
import { FileMenu } from './FileMenu';
import { RibbonButton, RibbonGroup } from './RibbonParts';
import { useUiSoundMuted } from '@/hooks/use-ui-sounds';

export interface RibbonFileProps {
  onOpenModel?: () => void;
  onSaveProject?: () => void;
  onOpenPrinterConfig?: () => void;
  /** Bouton Profils imprimante : visible dans Préparation et Prévisualisation seulement. */
  showPrinterButton?: boolean;
  /** Le menu Profils imprimante est ouvert. */
  printerConfigOpen?: boolean;
  selectedPrinter?: string;
  selectedFilament?: string;
}

/** Groupes du ruban présents dans tous les espaces (hors Dev) : projet, son de l'interface, imprimante. */
export const RibbonFileGroups: React.FC<RibbonFileProps> = ({
  onOpenModel,
  onSaveProject,
  onOpenPrinterConfig,
  showPrinterButton = true,
  printerConfigOpen = false,
  selectedPrinter = DEFAULT_PRINTER_NAME,
  selectedFilament = 'PLA Premium 1.75mm',
}) => {
  const [soundMuted, toggleSoundMuted] = useUiSoundMuted();
  return (
    <>
      <RibbonGroup label="Projet">
        <FileMenu onOpenProject={onOpenModel} onSaveProject={onSaveProject} />
        <RibbonButton
          icon={<RibbonIcon name="save" />}
          label="Enregistrer"
          title="Sauvegarder le Projet"
          description="Enregistrez l'état actuel de votre plateau et vos réglages dans un fichier de projet."
          onClick={() => onSaveProject?.()}
        />
      </RibbonGroup>
      <RibbonGroup label="Interface">
        <RibbonButton
          icon={<RibbonIcon name={soundMuted ? 'mute' : 'sound'} />}
          label={soundMuted ? 'Sons coupés' : 'Sons'}
          title={soundMuted ? 'Activer les sons' : 'Couper les sons'}
          description="Active ou coupe les sons de survol et de clic de l'interface. Coupés par défaut."
          onClick={toggleSoundMuted}
        />
      </RibbonGroup>
      {showPrinterButton && (
        <RibbonGroup label="Imprimante">
          <RibbonButton
            icon={<RibbonIcon name="printer" />}
            label={selectedPrinter}
            title="Configuration Imprimante & Filament"
            description={`Imprimante active : ${selectedPrinter} | Filament sélectionné : ${selectedFilament}. Cliquez pour modifier.`}
            active={printerConfigOpen}
            onClick={() => onOpenPrinterConfig?.()}
          />
        </RibbonGroup>
      )}
    </>
  );
};
