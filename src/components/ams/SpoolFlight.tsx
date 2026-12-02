import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'framer-motion';
import { AmsSpool } from './AmsSpool';
import { labelColor } from './amsLabelColor';
import { shadowFilter } from './spoolShadow';
import boxStyles from './AmsBox.module.scss';
import type { FilamentFinish } from '@/utils/filamentCatalog';

const FLIGHT = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const;

interface Origin {
  x: number;
  y: number;
}

interface SpoolFlightProps {
  /** Rectangle (écran) de départ. */
  from: DOMRect;
  /** Rectangle (écran) d'arrivée, relu à chaque image : si la mise en page bouge pendant le vol (police, centrage), la bobine se pose quand même au bon endroit, sans saut final. */
  to: () => DOMRect | null;
  color: string;
  finish: FilamentFinish | null;
  /** Vol vers l'AMS (retour) : l'ombre s'estompe et le nom du matériau, écrit sur les bobines de l'AMS, apparaît ; l'inverse à l'ouverture. */
  toAms: boolean;
  /** Matériau écrit sur la bobine dans l'AMS. */
  label: string;
  onDone: () => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Pose `el` entre les rectangles `a` et `b` (t de 0 à 1), dans le repère d'origine `o`. */
function place(el: HTMLElement, a: DOMRect, b: DOMRect, t: number, o: Origin) {
  el.style.left = `${lerp(a.left, b.left, t) - o.x}px`;
  el.style.top = `${lerp(a.top, b.top, t) - o.y}px`;
  el.style.width = `${lerp(a.width, b.width, t)}px`;
  el.style.height = `${lerp(a.height, b.height, t)}px`;
}

/**
 * Copie de la bobine qui vole d'un rectangle à l'autre : de l'AMS à la fiche à l'ouverture, de la fiche à l'AMS à la fermeture.
 * Elle a son propre calque fixe, sur <body> au-dessus du fond des boîtes de dialogue (d'où la mesure de son origine) ; la fiche n'apparaît qu'à l'arrivée.
 */
export const SpoolFlight: React.FC<SpoolFlightProps> = ({ from, to, color, finish, toAms, label, onDone }) => {
  const probe = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [origin, setOrigin] = useState<Origin | null>(null);
  useLayoutEffect(() => {
    const frame = probe.current?.offsetParent?.getBoundingClientRect();
    setOrigin({ x: frame?.left ?? 0, y: frame?.top ?? 0 });
  }, []);
  useLayoutEffect(() => {
    const el = box.current;
    if (!origin || !el) return undefined;
    let last = to() ?? from;
    const fade = (t: number) => {
      const k = toAms ? t : 1 - t; // 0 = bobine de la fiche (ombre), 1 = bobine de l'AMS (texte)
      el.style.filter = shadowFilter(1 - k);
      if (text.current) text.current.style.opacity = String(k);
    };
    place(el, from, last, 0, origin);
    fade(0);
    const run = animate(0, 1, {
      ...FLIGHT,
      onUpdate: (t) => {
        last = to() ?? last;
        place(el, from, last, t, origin);
        fade(t);
      },
      onComplete: () => {
        place(el, from, to() ?? last, 1, origin);
        fade(1);
        onDone();
      },
    });
    return () => run.stop();
    // Le vol ne se relance pas si le parent se redessine : ses entrées sont fixes pour toute sa durée.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reason: un seul vol par montage
  }, [origin]);
  return createPortal(
    // Calque propre (au-dessus du calque flouté, qui s'estompe sans emporter la bobine) ; son coin haut gauche est l'origine.
    <div style={{ position: 'fixed', inset: 0, zIndex: 100000, pointerEvents: 'none' }}>
      <span ref={probe} style={{ position: 'absolute', width: 0, height: 0 }} />
      {origin && (
        <div ref={box} style={{ position: 'absolute' }}>
          <AmsSpool color={color} finish={finish} />
          <span ref={text} className={boxStyles.material} style={{ color: labelColor(color), opacity: 0 }}>
            {label}
          </span>
        </div>
      )}
    </div>,
    document.body,
  );
};
