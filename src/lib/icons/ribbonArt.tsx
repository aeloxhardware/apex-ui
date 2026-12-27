import type { ReactElement } from 'react';

import { TEXTURE_ART } from './ribbonArtTexture';

/**
 * Dessins des icônes du ruban (jeu « Couleur libre », grille 48, voir `docs/CHARTE_ICONES.md` § 7) : plusieurs couleurs, traits fins,
 * rendu mat. Axes constants : X rouge, Y vert, Z bleu ; pièce imprimée en orange.
 */
export const RIBBON_ART = {
  folder: () => (
    <>
      <path d="M12 6h8l2 2h14v14H12z" fill="#2563eb" stroke="#93c5fd" strokeWidth="0.75" />
      <path d="M15 3.5h18v17h-18z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="0.6" />
      <path d="M18 7.5h12M18 10.5h12M18 13.5h8" fill="none" stroke="#94a3b8" strokeWidth="0.8" />
      <path d="M9 12h7l2 2h21v8H9z" fill="#16a34a" stroke="#86efac" strokeWidth="0.75" />
      <path d="M6 20h36v22l-3 3H9l-3-3z" fill="#6e7888" stroke="#d4dae3" strokeWidth="1.2" />
      <path d="M6 20h36v3h-36z" fill="#b6bfcc" stroke="#d4dae3" strokeWidth="0.8" />
      <path d="M10 26h28v14l-2 2H12l-2-2z" fill="#3b4452" stroke="#9aa5b4" strokeWidth="0.8" />
      <path d="M19 29h10v5h-10z" fill="#f8fafc" stroke="#9aa5b4" strokeWidth="0.6" />
      <path d="M21 31.5h6" fill="none" stroke="#64748b" strokeWidth="0.7" />
      <path d="M17 36h14v2.5h-14z" fill="#d1d5db" stroke="#6b7280" strokeWidth="0.6" />
      <path d="M13.58 28.95L12.80 29.40L12.02 28.95L12.02 28.05L12.80 27.60L13.58 28.05z" fill="#cbd5e1" stroke="none" strokeWidth="1" />
      <path d="M35.98 28.95L35.20 29.40L34.42 28.95L34.42 28.05L35.20 27.60L35.98 28.05z" fill="#cbd5e1" stroke="none" strokeWidth="1" />
    </>
  ),
  save: () => (
    <>
      <path d="M14 29V10l4-4h14v23z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1" />
      <path d="M18 8h2v5h-2z" fill="#eab308" stroke="#a16207" strokeWidth="0.4" />
      <path d="M21 8h2v5h-2z" fill="#eab308" stroke="#a16207" strokeWidth="0.4" />
      <path d="M24 8h2v5h-2z" fill="#eab308" stroke="#a16207" strokeWidth="0.4" />
      <path d="M27 8h2v5h-2z" fill="#eab308" stroke="#a16207" strokeWidth="0.4" />
      <path d="M16.5 16h13v10h-13z" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="0.5" />
      <path d="M18.5 19h9M18.5 22h6" fill="none" stroke="#ffffff" strokeWidth="0.9" />
      <path d="M5 29h38v10l-3 3H8l-3-3z" fill="#768090" stroke="#d4dae3" strokeWidth="1.2" />
      <path d="M12 28h22v3h-22z" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.6" />
      <path d="M9 34.5h3v2h-3z" fill="#22c55e" stroke="none" strokeWidth="1" />
      <path d="M16 35.5h20M16 38.5h12" fill="none" stroke="#3b4452" strokeWidth="0.9" />
      <path d="M39 6v15M35 17l4 4 4-4" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="square" />
    </>
  ),
  sound: () => (
    <>
      <path d="M5 18h6l1.5 1.5v9L11 30H5l-1.5-1.5v-9z" fill="#374151" stroke="#cbd5e1" strokeWidth="1.2" />
      <path d="M6.5 21v6M8.5 21v6" fill="none" stroke="#6b7280" strokeWidth="0.7" />
      <path d="M14.5 18 24 9.5v29L14.5 30z" fill="#808a98" stroke="#e5e7eb" strokeWidth="1.2" strokeLinejoin="bevel" />
      <path d="M19 14v20" fill="none" stroke="#e5e7eb" strokeWidth="0.7" />
      <path d="M15.5 21.5h2v5h-2z" fill="#1f2937" stroke="none" strokeWidth="1" />
      <path d="M29 20l3 4-3 4M33 16l6 8-6 8M37 12l9 12-9 12" fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeLinejoin="miter" />
    </>
  ),
  mute: () => (
    <>
      <path d="M5 18h6l1.5 1.5v9L11 30H5l-1.5-1.5v-9z" fill="#374151" stroke="#cbd5e1" strokeWidth="1.2" />
      <path d="M6.5 21v6M8.5 21v6" fill="none" stroke="#6b7280" strokeWidth="0.7" />
      <path d="M14.5 18 24 9.5v29L14.5 30z" fill="#808a98" stroke="#e5e7eb" strokeWidth="1.2" strokeLinejoin="bevel" />
      <path d="M19 14v20" fill="none" stroke="#e5e7eb" strokeWidth="0.7" />
      <path d="M15.5 21.5h2v5h-2z" fill="#1f2937" stroke="none" strokeWidth="1" />
      <path
        d="M43.85 27.25L39.25 31.85L32.75 31.85L28.15 27.25L28.15 20.75L32.75 16.15L39.25 16.15L43.85 20.75z"
        fill="#dc2626"
        stroke="#fca5a5"
        strokeWidth="1"
      />
      <path d="M31 29 41 19" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="butt" />
    </>
  ),
  printer: () => (
    <>
      <path d="M7 4h34l3 3v32l-3 3H7l-3-3V7z" fill="#202834" stroke="#cbd5e1" strokeWidth="1.2" />
      <path d="M8 8h32v25h-32z" fill="#0b1220" stroke="#475569" strokeWidth="0.6" />
      <path d="M8 12h32M8 14.5h32" fill="none" stroke="#9ca3af" strokeWidth="1.1" />
      <path d="M24 1v9" fill="none" stroke="#f97316" strokeWidth="1.4" />
      <path d="M19 9h10v8l-2 2h-6l-2-2z" fill="#2563eb" stroke="#bfdbfe" strokeWidth="0.8" />
      <path d="M21 11.5h6M21 13.5h6" fill="none" stroke="#1e3a8a" strokeWidth="0.8" />
      <path d="M22.5 19h3l-1.5 2.5z" fill="#d4a24c" stroke="#fde68a" strokeWidth="0.4" />
      <path d="M19 23h10v7h-10z" fill="#f97316" stroke="#fed7aa" strokeWidth="0.5" />
      <path d="M19 25h10M19 27h10M19 29h10" fill="none" stroke="#c2410c" strokeWidth="0.6" />
      <path d="M10 30h28v2h-28z" fill="#9ca3af" stroke="#e5e7eb" strokeWidth="0.5" />
      <path d="M11 33h26" fill="none" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="2 1" />
      <path d="M12.78 31.45L12.00 31.90L11.22 31.45L11.22 30.55L12.00 30.10L12.78 30.55z" fill="#1f2937" stroke="none" strokeWidth="1" />
      <path d="M36.78 31.45L36.00 31.90L35.22 31.45L35.22 30.55L36.00 30.10L36.78 30.55z" fill="#1f2937" stroke="none" strokeWidth="1" />
      <path d="M4 35h40" fill="none" stroke="#cbd5e1" strokeWidth="1" />
      <path d="M9 37h11v3h-11z" fill="#0ea5e9" stroke="#7dd3fc" strokeWidth="0.5" />
      <path d="M38.39 39.30L37.00 40.10L35.61 39.30L35.61 37.70L37.00 36.90L38.39 37.70z" fill="#94a3b8" stroke="none" strokeWidth="1" />
      <path d="M37.52 38.80L37.00 39.10L36.48 38.80L36.48 38.20L37.00 37.90L37.52 38.20z" fill="#1f2937" stroke="none" strokeWidth="1" />
    </>
  ),
  import: () => (
    <>
      <path d="M4 38h30v2.5h-30z" fill="#9ca3af" stroke="#e5e7eb" strokeWidth="0.5" />
      <path d="M5 42H33" fill="none" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="2 1" />
      <path d="M8 18h18v18h-18z" fill="#f97316" stroke="#fed7aa" strokeWidth="0.7" />
      <path d="M8 18l6.3 -6.3h18l-6.3 6.3z" fill="#fb923c" stroke="#fed7aa" strokeWidth="0.7" />
      <path d="M26 18l6.3 -6.3v18l-6.3 6.3z" fill="#c2410c" stroke="#fed7aa" strokeWidth="0.7" />
      <path d="M8 22.50h18M8 27.00h18M8 31.50h18" fill="none" stroke="#c2410c" strokeWidth="0.6" />
      <path d="M31 4h13v13h-13z" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="0.8" />
      <path d="M37.5 7v7M34 10.5h7" fill="none" stroke="#ffffff" strokeWidth="2" />
    </>
  ),
  move: () => (
    <>
      <path d="M22 26L40.06 26.00" fill="none" stroke="#ef4444" strokeWidth="2.2" />
      <path d="M45 26L40.06 29.80L40.06 22.20z" fill="#ef4444" stroke="none" strokeWidth="1" />
      <path d="M22 26L22.00 7.94" fill="none" stroke="#3b82f6" strokeWidth="2.2" />
      <path d="M22 3L25.80 7.94L18.20 7.94z" fill="#3b82f6" stroke="none" strokeWidth="1" />
      <path d="M22 26L11.49 36.51" fill="none" stroke="#22c55e" strokeWidth="2.2" />
      <path d="M8 40L8.81 33.82L14.18 39.19z" fill="#22c55e" stroke="none" strokeWidth="1" />
      <path d="M24.25 27.30L22.00 28.60L19.75 27.30L19.75 24.70L22.00 23.40L24.25 24.70z" fill="#f8fafc" stroke="none" strokeWidth="1" />
    </>
  ),
  rotate: () => (
    <>
      <path d="M4.5 24A19.5 7 0 0 1 43.5 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" />
      <path d="M24 4.5A7 19.5 0 0 0 24 43.5" fill="none" stroke="#ef4444" strokeWidth="1.8" />
      <path d="M43.5 24A19.5 7 0 0 1 4.5 24" fill="none" stroke="#3b82f6" strokeWidth="2" />
      <path d="M24 4.5A7 19.5 0 0 1 24 43.5" fill="none" stroke="#ef4444" strokeWidth="2" />
      <path d="M10.21 10.21A19.5 19.5 0 1 1 10.21 37.79A19.5 19.5 0 0 1 10.21 10.21" fill="none" stroke="#22c55e" strokeWidth="2" />
      <path d="M26.08 25.20L24.00 26.40L21.92 25.20L21.92 22.80L24.00 21.60L26.08 22.80z" fill="#f8fafc" stroke="none" strokeWidth="1" />
    </>
  ),
  scale: () => (
    <>
      <path
        d="M22 26H40M22 26V8M22 26L9.5 38.5"
        fill="none"
        stroke="#f8fafc"
        strokeWidth="1.6"
        strokeDasharray="1.8 1.4"
        strokeLinecap="butt"
      />
      <path d="M39.5 22.5h7v7h-7z" fill="#ef4444" stroke="none" strokeWidth="1" />
      <path d="M18.5 1.5h7v7h-7z" fill="#3b82f6" stroke="none" strokeWidth="1" />
      <path d="M6 35h7v7h-7z" fill="#22c55e" stroke="none" strokeWidth="1" />
      <path d="M19.4 23.4h5.2v5.2h-5.2z" fill="#f8fafc" stroke="none" strokeWidth="1" />
    </>
  ),
  cut: () => (
    <>
      <path d="M8 14l5-6h22l5 6z" fill="#fdba74" stroke="#ffedd5" strokeWidth="0.7" />
      <path d="M8 14h32v9h-32z" fill="#f97316" stroke="#ffedd5" strokeWidth="0.7" />
      <path d="M8 18.5h32" fill="none" stroke="#c2410c" strokeWidth="0.6" />
      <path d="M8 28h32v14h-32z" fill="#b8bfc9" stroke="#f8fafc" strokeWidth="0.7" />
      <path d="M8 32.5h32M8 37h32" fill="none" stroke="#6b7280" strokeWidth="0.6" />
      <path d="M3 25.5h42" fill="none" stroke="#ef4444" strokeWidth="1.6" strokeDasharray="3 2" />
    </>
  ),
  arrange: () => (
    <>
      <path d="M4 6h40v36h-40z" fill="#1f2937" stroke="#cbd5e1" strokeWidth="1.2" />
      <path d="M14 8v32M24 8v32M34 8v32M6 16h36M6 24h36M6 32h36" fill="none" stroke="#334155" strokeWidth="0.5" />
      <path d="M8 10h12v10h-12z" fill="#22c55e" stroke="#bbf7d0" strokeWidth="0.6" />
      <path d="M26 10h13v10h-13z" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="0.6" />
      <path d="M19.20 35.00L14.00 38.00L8.80 35.00L8.80 29.00L14.00 26.00L19.20 29.00z" fill="#eab308" stroke="#fef08a" strokeWidth="0.6" />
      <path d="M26 38l6.5-11 6.5 11z" fill="#ef4444" stroke="#fecaca" strokeWidth="0.6" />
    </>
  ),
  camera: () => (
    <>
      <path d="M4 24Q24 7 44 24Q24 41 4 24z" fill="#e5e7eb" stroke="#94a3b8" strokeWidth="1" />
      <circle cx="24" cy="24" r="8.2" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="0.8" />
      <circle cx="24" cy="24" r="5.4" fill="none" stroke="#93c5fd" strokeWidth="0.7" />
      <circle cx="24" cy="24" r="3.2" fill="#0b1220" />
      <path d="M4 24Q24 7 44 24" fill="none" stroke="#475569" strokeWidth="2" />
    </>
  ),
  texture: TEXTURE_ART,
} satisfies Record<string, () => ReactElement>;

export type RibbonIconName = keyof typeof RIBBON_ART;
