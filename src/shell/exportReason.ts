import type { ShellProps } from './shellTypes';

/** Raison pour laquelle l'export G-code de Prévisualisation est indisponible. */
export const exportReason = (preview: ShellProps['preview']): string => {
  if (!preview.fileInfo) return 'Chargez un G-code pour pouvoir l’exporter.';
  return preview.conversion.status === 'running'
    ? 'Conversion en cours…'
    : "Convertissez d'abord le G-code 3 axes en polaire (carte Conversion, sous les panneaux).";
};
