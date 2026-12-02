"use client";

import { Suspense, lazy } from 'react';
// HashRouter : sous file:// (application de bureau) le chemin de la page n'est pas « / », BrowserRouter ne reconnaitrait aucune route.
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { useUiSounds } from '@/hooks/use-ui-sounds';
import { useSaveShortcut } from '@/hooks/use-save-shortcut';
import { GpuWarningFrame } from '@/components/GpuWarningFrame';
import { ShutdownSequence } from '@/components/ShutdownSequence';

// Page principale chargée à la demande (panneaux de verre, rideaux, framer-motion…).
const Index = lazy(() => import('./pages/Index'));

function LiquidApp() {
  // Sons de survol/clic sur les éléments interactifs de toute l'interface
  // (voir src/hooks/use-ui-sounds.ts) - monté une seule fois ici.
  useUiSounds();
  // Ctrl+S : enregistrement du projet par la boîte « Enregistrer sous ».
  useSaveShortcut();

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Index />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <GpuWarningFrame>
      <Suspense fallback={null}>
        <LiquidApp />
      </Suspense>
      <ShutdownSequence />
    </GpuWarningFrame>
  );
}

export default App;
