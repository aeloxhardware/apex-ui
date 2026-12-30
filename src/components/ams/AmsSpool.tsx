import React, { useId } from 'react';
import type { FilamentFinish } from '@/utils/filamentCatalog';
import { BANDS, FLANGE_COLOR, GLINTS, SHADE_LIGHT, STRANDS, type FinishKey } from './spoolArt';

const FLANGE = { fill: FLANGE_COLOR, stroke: FLANGE_COLOR, strokeWidth: 1, vectorEffect: 'non-scaling-stroke' } as const;

const FinishLayers: React.FC<{ finish: FinishKey; uid: string }> = ({ finish, uid }) => (
  <>
    {BANDS[finish].map((b) => (
      <rect key={b.y} x="7" y={b.y} width="41" height={b.h} fill={`url(#${uid}-${b.dark ? 'dark' : 'light'})`} opacity={b.a} />
    ))}
    {finish === 'matte' && <rect x="7" y="9" width="41" height="82" rx="3" fill="rgba(128,128,128,0.12)" />}
    {finish === 'sparkle' && GLINTS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill="#fff" opacity="0.9" />)}
  </>
);

/**
 * Une bobine vue de face dans l'AMS, axe à l'horizontale (viewBox 55 × 100, étirée en largeur seulement quand elle est
 * réduite : la hauteur ne change jamais) : deux joues gris 474951 de part et d'autre, le filament enroulé entre elles
 * (spires en traits verticaux, cylindre ombré). L'éclat du filament dépend de l'aspect du profil (`finish`, cf.
 * FilamentFinish) : mat sans reflet, brillant à reflet net, soyeux à reflet large, métallisé rayé, pailleté ponctué.
 */
export const AmsSpool: React.FC<{ color: string; finish: FilamentFinish | null }> = ({ color, finish }) => {
  const uid = `ams-${useId().replace(/:/g, '')}`; // les « : » de useId gênent url(#…)
  const key: FinishKey = finish ?? 'standard';
  const flange = FLANGE;
  return (
    <svg viewBox="0 0 55 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="0.3" stopColor="#fff" stopOpacity={SHADE_LIGHT[key]} />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${uid}-light`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-dark`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.5" stopColor="#000" stopOpacity="1" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="7" y="9" width="41" height="82" rx="3" fill={color} />
      {STRANDS.map((x) => (
        <line key={x} x1={x} y1="9" x2={x} y2="91" stroke="rgba(0,0,0,0.16)" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
      ))}
      <rect x="7" y="9" width="41" height="82" rx="3" fill={`url(#${uid}-shade)`} />
      <FinishLayers finish={key} uid={uid} />
      <rect x="0.6" y="0.6" width="7" height="98.8" rx="3" {...flange} />
      <rect x="47.4" y="0.6" width="7" height="98.8" rx="3" {...flange} />
    </svg>
  );
};
