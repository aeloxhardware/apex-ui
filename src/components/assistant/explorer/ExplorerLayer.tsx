import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ApexButton } from '@/components/apex-ui/ApexButton';
import { CustomTooltip } from '@/components/CustomTooltip';
import { isHuman } from '@/utils/explorer/human/human';
import { EXPLORER_TIP } from '@/utils/explorer/explorerMessages';
import { hideBottomTip, showBottomTip } from '../../edit-node/bottomTooltip';
import { createBeam } from './explorerBeam';
import { takeExplorer } from './explorerGl';
import { startOuting, type Outing } from './explorerRun';
import type { Speech } from './explorerStages';
import { createTalkMover } from './explorerTalk';
import type { EscapePoint } from './useOrbEscape';
import styles from './ExplorerLayer.module.scss';

export interface ExplorerHandle {
  recall: () => void;
}

interface ExplorerLayerProps {
  from: EscapePoint;
  /** Centre de sa bulle, ou `null` si elle n'est plus affichée. */
  home: () => { x: number; y: number } | null;
  /** Fondu avec la sphère de la bulle : 0 dehors, 1 rentré. */
  onMerge: (k: number) => void;
  onHome: () => void;
  ref?: React.Ref<ExplorerHandle>;
}

const POP = { duration: 0.22, ease: [0.16, 1, 0.3, 1] } as const;

/** Cadre lumineux autour de l'outil dont l'Assistant parle. */
const ToolLight: React.FC<{ tool: Element }> = ({ tool }) => {
  const { x, y, width, height } = tool.getBoundingClientRect();
  return (
    <motion.div
      className={styles.light}
      style={{ left: x - 4, top: y - 4, width: width + 8, height: height + 8 }}
      initial={{ opacity: 0, scale: 1.35 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={POP}
    />
  );
};

/** L'Assistant hors de sa bulle : un petit calque 3D qui vole au-dessus de l'interface, ses messages et ses boutons (ADR 0012). */
export const ExplorerLayer: React.FC<ExplorerLayerProps> = ({ from, home, onMerge, onHome, ref }) => {
  const stage = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLCanvasElement>(null);
  const bolts = useRef<SVGPathElement>(null);
  const sparks = useRef<SVGPathElement>(null);
  const outing = useRef<Outing | null>(null);
  const live = useRef({ home, onMerge, onHome });
  live.current = { home, onMerge, onHome };
  const [speech, setSpeech] = useState<Speech | null>(null);
  const [tool, setTool] = useState<Element | null>(null);
  useImperativeHandle(ref, () => ({ recall: () => outing.current?.recall() }), []);

  useLayoutEffect(() => {
    const el = stage.current;
    const drawing = el && takeExplorer();
    const mover = talk.current && createTalkMover(talk.current);
    const ray = beam.current && createBeam(beam.current);
    if (!el || !drawing || !mover || !ray) {
      live.current.onHome();
      return undefined;
    }
    const { canvas, painter } = drawing;
    el.append(canvas);
    let at = { ...from.orb };
    const place = (next: { x: number; y: number }, eye = next, dt = 0) => {
      at = { x: next.x, y: next.y };
      el.style.transform = `translate(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px) translate(-50%, -50%)`;
      if (grip.current) {
        grip.current.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
        grip.current.dataset.human = String(isHuman());
      }
      mover.move(at);
      ray.draw(eye, dt);
    };
    place(at);
    outing.current = startOuting({
      painter,
      from,
      home: () => live.current.home(),
      place,
      fire: (shots) => {
        bolts.current?.setAttribute('d', shots?.bolts ?? '');
        sparks.current?.setAttribute('d', shots?.sparks ?? '');
      },
      merge: (k) => {
        el.style.opacity = String(1 - k);
        live.current.onMerge(k);
      },
      say: (next) => {
        mover.say(next);
        setSpeech(next);
      },
      light: setTool,
      check: (on) => {
        if (grip.current) grip.current.dataset.check = String(on);
      },
      beam: ray.aim,
      onHome: () => live.current.onHome(),
    });
    return () => {
      outing.current?.stop();
      outing.current = null;
      painter.dispose();
      canvas.remove();
      mover.dispose();
    };
  }, [from]);
  // Il peut disparaître sous la souris : le bandeau du bas ne garde pas son texte.
  useEffect(() => hideBottomTip, []);

  return createPortal(
    <div className={styles.layer} data-apex-explorer="">
      <canvas ref={beam} className={styles.beam} aria-hidden="true" />
      <svg className={styles.shots} aria-hidden="true">
        <path ref={bolts} className={styles.bolts} />
        <path ref={sparks} className={styles.sparks} />
      </svg>
      <AnimatePresence>{tool && <ToolLight key="tool" tool={tool} />}</AnimatePresence>
      <div ref={stage} className={styles.canvas} aria-hidden="true" />
      <div
        ref={grip}
        className={styles.grip}
        onPointerDown={(e) => outing.current?.grab(e)}
        onPointerEnter={() => showBottomTip(EXPLORER_TIP)}
        onPointerLeave={hideBottomTip}
      />
      <div ref={talk} className={styles.talk} role="status">
        <AnimatePresence mode="popLayout">
          {speech && (
            <motion.div
              key={speech.text}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={POP}
            >
              <div className={styles.speech}>{speech.text}</div>
              <div className={styles.offers}>
                {speech.offers.map(({ key, label, desc }, i) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ ...POP, delay: 0.35 + 0.1 * i }}
                  >
                    <CustomTooltip inline content={label} description={desc}>
                      <ApexButton variant={key === 'dismiss' ? 'glass' : 'accent'} onClick={() => outing.current?.choose(key)}>
                        {label}
                      </ApexButton>
                    </CustomTooltip>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>,
    document.body,
  );
};
