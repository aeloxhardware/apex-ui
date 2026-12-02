import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

/**
 * Banc d'essai de la pilule de l'Assistant dans l'application (cf. src/lab/assistant-pill/) : le vrai composant
 * `AssistantCorner` sur un fond neutre, avec des scénarios simulés (`?mock=conversation`, `loading`, `micoff`…) ou
 * branché sur le vrai service lancé à la main (`?live`). Port 8092 ; tourne à côté de l'application (8080) et des autres bancs.
 */
export default defineConfig(() => ({
  root: path.resolve(__dirname, 'src/lab/assistant-pill'),
  server: { host: '::', port: 8092, strictPort: true },
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
}));
