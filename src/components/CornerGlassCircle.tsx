import React from 'react';
import { AssistantCorner } from './assistant/AssistantCorner';
import { useAssistantPanel } from './assistant/useAssistantPanel';

/**
 * Entrée de l'Assistant, au coin inférieur droit (rendue par `Index.tsx`) : le cercle de verre et sa sphère
 * (`assistant/AssistantCorner.tsx`) branchés sur le vrai Assistant. Les modèles ne se chargent qu'au clic
 * (`assistant/useAssistantPanel.ts`).
 */
export const CornerGlassCircle: React.FC = () => <AssistantCorner panel={useAssistantPanel()} />;
