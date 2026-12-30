/** Après le chargement d'un fichier : pièce hors du plateau détectée, recentrage proposé, annulable par Ctrl+Z. */
import { useEffect, useRef } from 'react';
import { onApex } from '@/events/apexEvents';
import { historyKeyAction } from '@/utils/historyKey';
import { isPreviewSpace } from '@/utils/previewSpace';
import { recenterStep, type RecenterEntry } from '@/utils/recenterHistory';
import { recenterOfferStore } from '@/utils/recenterOffer';
import { findOffPlate, profilePlateOutline, recenterGCode, type OffPlateReport } from '@/utils/gcodeRecenter';
import {
  HEAVY_GCODE_CHARS,
  loadGCodeFile,
  loadGCodeText,
  publishEditFileInfo,
  setLoadingCurtain,
  type GCodeSession,
} from './gcodePreviewSession';

const mm = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

function offerMessage({ dx, dy, stillOutside }: Extract<OffPlateReport, { kind: 'movable' }>): string {
  const limit = stillOutside ? ' La pièce étant plus grande que le plateau, elle dépassera encore.' : '';
  return `Des trajectoires sortent du plateau. Recentrer l'impression et son G-code au milieu du plateau (X ${mm(dx)} mm, Y ${mm(dy)} mm) ?${limit}`;
}

const CURTAIN = 'Recentrage du G-code';
/** Dernier recentrage de chaque session, repérée par sa référence stable au fichier affiché. */
const histories = new WeakMap<GCodeSession['currentRef'], RecenterEntry>();

/** Rideau d'un gros fichier : affiché, puis deux images pour qu'il soit peint avant le calcul qui suit. */
async function coverIfHeavy(text: string) {
  if (text.length <= HEAVY_GCODE_CHARS) return;
  setLoadingCurtain(true, CURTAIN);
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

/** Affiche `text` à la place du G-code courant, sous le même nom et le même chemin. */
async function replaceText(s: GCodeSession, text: string): Promise<boolean> {
  const current = s.currentRef.current;
  if (!current) return false;
  const next = await loadGCodeText(s, text, current.name, CURTAIN);
  if (!next) return false;
  if (s.currentRef.current) s.currentRef.current.path = current.path;
  publishEditFileInfo(s);
  s.sourceRef.current = next.kind === 'cartesian' ? { text, name: current.name, parsed: next } : null;
  return true;
}

/** Remplace le G-code affiché par sa version translatée ; le fichier sur disque n'est écrit qu'à l'enregistrement. */
async function applyRecenter(s: GCodeSession, dx: number, dy: number) {
  const current = s.currentRef.current;
  const parsed = s.parsedRef.current;
  if (!current || !parsed) return;
  await coverIfHeavy(current.text);
  const result = recenterGCode(current.text, parsed, dx, dy);
  if (result.ok === false) {
    setLoadingCurtain(false);
    console.error(`Recentrage impossible : ${result.error}`);
    return;
  }
  if (await replaceText(s, result.text)) histories.set(s.currentRef, { before: current.text, after: result.text });
}

/** Ctrl+Z annule le recentrage, Ctrl+Y le rétablit (espace Prévisualisation). */
export function useRecenterUndo(s: GCodeSession) {
  const session = useRef(s);
  session.current = s;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const action = historyKeyAction(e);
      const entry = histories.get(session.current.currentRef);
      const shown = session.current.currentRef.current?.text;
      if (!action || !entry || shown === undefined || !isPreviewSpace()) return;
      const text = recenterStep(entry, shown, action);
      if (text === null) return;
      e.preventDefault();
      // Après une annulation, la pièce est de nouveau dehors : la carte revient, sans reposer la question au centre.
      void coverIfHeavy(text)
        .then(() => replaceText(session.current, text))
        .then((shown) => {
          if (shown) offerRecenter(session.current, true);
        });
    };
    window.addEventListener('keydown', onKey);
    const offNew = onApex('apex-new-project', recenterOfferStore.close);
    return () => {
      window.removeEventListener('keydown', onKey);
      offNew();
    };
  }, []);
}

/** Déplacement à proposer pour le G-code affiché ; un cas non déplaçable est seulement signalé. */
function movableReport(s: GCodeSession) {
  const parsed = s.parsedRef.current;
  const report = parsed ? findOffPlate(parsed, profilePlateOutline()) : null;
  if (report?.kind === 'polar') {
    console.warn(
      'Des trajectoires sortent du plateau. Un G-code polaire ne peut pas être déplacé : replacez le modèle et découpez à nouveau.',
    );
    return null;
  }
  if (report && Math.hypot(report.dx, report.dy) < 0.1) {
    console.warn('La pièce est plus grande que le plateau : elle est déjà centrée.');
    return null;
  }
  return report;
}

/** « Recentrer » : la mesure est refaite sur le fichier affiché au moment du clic. */
async function acceptOffer(s: GCodeSession) {
  recenterOfferStore.close();
  const report = movableReport(s);
  if (report) await applyRecenter(s, report.dx, report.dy);
}

/** Ouvre la boîte (ou la carte si `docked`) quand le G-code affiché sort du plateau, la ferme sinon. */
function offerRecenter(s: GCodeSession, docked = false) {
  const report = movableReport(s);
  if (!report) {
    recenterOfferStore.close();
    return;
  }
  recenterOfferStore.show({ message: offerMessage(report), docked, accept: () => void acceptOffer(s) });
}

/** Charge un fichier, puis propose le recentrage s'il le faut. */
export async function loadFileAndOfferRecenter(s: GCodeSession, file: File) {
  const seq = s.loadSeqRef.current;
  recenterOfferStore.close();
  await loadGCodeFile(s, file);
  if (seq !== s.loadSeqRef.current) offerRecenter(s);
}
