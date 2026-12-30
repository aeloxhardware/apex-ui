import React from 'react';
import { AssistantMount } from './assistant/AssistantMount';

/**
 * Entrée de l'Assistant, au coin inférieur droit (rendue par `Index.tsx`) : le cercle de verre et sa sphère, branchés sur le vrai
 * Assistant. Les modèles ne se chargent qu'au clic (`assistant/useAssistantPanel.ts`).
 */
export const CornerGlassCircle: React.FC = () => <AssistantMount />;
