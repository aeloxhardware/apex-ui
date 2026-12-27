import type { ReactElement } from 'react';

/** Texture : un cube dont chaque face porte sa matière (briques, feuilles, moletage), dessinée dans le plan de la face. */
export const TEXTURE_ART = (): ReactElement => (
  <>
    <path d="M6 16h26v26h-26z" fill="#b45309" stroke="#fed7aa" strokeWidth="0.7" />
    <path d="M6 16l9.1 -9.1h26l-9.1 9.1z" fill="#166534" stroke="#fed7aa" strokeWidth="0.7" />
    <path d="M32 16l9.1 -9.1v26l-9.1 9.1z" fill="#4b5563" stroke="#fed7aa" strokeWidth="0.7" />
    <path
      d="M6 22.5h26M6 29h26M6 35.5h26M15 16v6.5M24 16v6.5M10.5 22.5V29M19 22.5V29M28 22.5V29M15 29v6.5M24 29v6.5M10.5 35.5V42M19 35.5V42M28 35.5V42"
      fill="none"
      stroke="#fed7aa"
      strokeWidth="0.7"
    />
    <clipPath id="apex-ribbon-texture-top">
      <rect x="0" y="0" width="26" height="10" />
    </clipPath>
    <clipPath id="apex-ribbon-texture-side">
      <rect x="0" y="0" width="10" height="26" />
    </clipPath>
    <g transform="matrix(1 0 0.91 -0.91 6 16)" clipPath="url(#apex-ribbon-texture-top)">
      <g transform="translate(3.5 2.6) rotate(25)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g transform="translate(10 2.4) rotate(-20)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g transform="translate(16.5 2.7) rotate(30)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g transform="translate(23 2.5) rotate(-25)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g transform="translate(6.5 7.4) rotate(-30)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g transform="translate(13 7.6) rotate(20)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g transform="translate(19.5 7.3) rotate(-15)">
        <path d="M-2.9 0Q0 -1.9 2.9 0Q0 1.9 -2.9 0z" fill="#4ade80" stroke="#14532d" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <path d="M-2.9 0H2.9" fill="none" stroke="#14532d" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </g>
    </g>
    <g transform="matrix(0.91 -0.91 0 1 32 16)" clipPath="url(#apex-ribbon-texture-side)">
      <path
        d="M-28.6 0L-2.6000000000000014 26M-28.6 26L-2.6000000000000014 0M-26.0 0L0.0 26M-26.0 26L0.0 0M-23.400000000000002 0L2.599999999999998 26M-23.400000000000002 26L2.599999999999998 0M-20.8 0L5.199999999999999 26M-20.8 26L5.199999999999999 0M-18.2 0L7.800000000000001 26M-18.2 26L7.800000000000001 0M-15.600000000000001 0L10.399999999999999 26M-15.600000000000001 26L10.399999999999999 0M-13.0 0L13.0 26M-13.0 26L13.0 0M-10.4 0L15.6 26M-10.4 26L15.6 0M-7.800000000000001 0L18.2 26M-7.800000000000001 26L18.2 0M-5.2 0L20.8 26M-5.2 26L20.8 0M-2.6 0L23.4 26M-2.6 26L23.4 0M0.0 0L26.0 26M0.0 26L26.0 0M2.6 0L28.6 26M2.6 26L28.6 0M5.2 0L31.2 26M5.2 26L31.2 0M7.800000000000001 0L33.8 26M7.800000000000001 26L33.8 0M10.4 0L36.4 26M10.4 26L36.4 0"
        fill="none"
        stroke="#d1d5db"
        strokeWidth="0.6"
        vectorEffect="non-scaling-stroke"
      />
    </g>
    <path d="M6 16l9.1-9.1h26L32 16zM32 16l9.1-9.1v26L32 42z" fill="none" stroke="#fed7aa" strokeWidth="0.7" />
  </>
);
