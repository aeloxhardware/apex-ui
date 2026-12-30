import React from 'react';
import { ORB_FILTER_ID } from '@/utils/orbColor';
import { ORB_DROPS } from '@/utils/orbFluid';

/** Une goutte de couleur : pleine au centre, fondue au bord pour se mêler à ses voisines. */
const dropImage = (color: string): string => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><radialGradient id="g">` +
    `<stop offset="0" stop-color="${color}"/><stop offset=".35" stop-color="${color}" stop-opacity=".8"/><stop offset=".7" stop-color="${color}" stop-opacity=".25"/>` +
    `<stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="128" height="128" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
const DROPS = ORB_DROPS.map(({ color }) => ({ color, href: dropImage(color) }));

/**
 * Le filtre qui colore la sphère : une goutte par couleur, déplacée à chaque image (`useOrbPaint`), des remous qui déforment leurs
 * frontières, le tout découpé par les points de la sphère (seule leur transparence compte), avec un halo fluo et des points doublés pour l'éclat. Hors écran mais jamais en
 * `display: none`, qui désactiverait le filtre.
 */
export const OrbGradientDefs: React.FC<{ size: number }> = ({ size }) => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
    <filter id={ORB_FILTER_ID} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feFlood floodColor="#3f6cff" result="base" />
      {DROPS.map(({ color, href }) => (
        <feImage key={color} href={href} x="0" y="0" width={size} height={size} preserveAspectRatio="none" result={color} />
      ))}
      <feMerge result="colors">
        <feMergeNode in="base" />
        {DROPS.map(({ color }) => (
          <feMergeNode key={color} in={color} />
        ))}
      </feMerge>
      <feTurbulence type="fractalNoise" baseFrequency={2.2 / size} numOctaves={2} seed={7} result="swirl" />
      <feDisplacementMap in="colors" in2="swirl" scale={size * 0.45} xChannelSelector="R" yChannelSelector="G" result="fluid" />
      {/* Refus signalé : rose-rouge par-dessus les couleurs, dont `useOrbPaint` règle l'opacité (0 au repos). */}
      <feFlood floodColor="#ff2558" floodOpacity="0" result="refusal" />
      <feMerge result="painted">
        <feMergeNode in="fluid" />
        <feMergeNode in="refusal" />
      </feMerge>
      <feComposite in="painted" in2="SourceGraphic" operator="in" result="dots" />
      <feGaussianBlur in="dots" stdDeviation={size * 0.03} result="halo" />
      <feMerge>
        <feMergeNode in="halo" />
        <feMergeNode in="dots" />
        <feMergeNode in="dots" />
      </feMerge>
    </filter>
  </svg>
);
