/**
 * G-code dont les dépôts sortent du plateau : détection, puis recentrage par translation des mots X et Y.
 *
 * La translation est exacte pour un fichier cartésien ou XYZAB (la tête s'incline, le plateau ne tourne pas). En polaire
 * 4 axes, déplacer la pièce changerait le plan d'inclinaison de la tête : le cas est signalé, jamais réécrit.
 *
 * Seule l'impression est déplacée : la purge et les scripts de début et de fin restent aux coordonnées de la machine.
 */
import type { GCodeMove, ParsedGCode } from '@/components/gcodeParse';
import { setWord } from '@/utils/gcodeWriter';
import { nozzleTipActive } from '@/utils/kinematics';
import { DEFAULT_PRINTER_PROFILE, machineFacts, PLATE_RADIUS_MM } from '@/utils/machineProfile';

const TOLERANCE_MM = 0.01;
/** Au-delà de l'emprise imprimée élargie de cette marge, un mouvement de fin est un rangement de la machine. */
const END_MARGIN_MM = 10;
const DIGITS = 3;

/** Contour du plateau, centré sur l'origine : rectangle quand le profil le donne, sinon disque. */
export type PlateOutline = { width: number; depth: number } | { radius: number };

export function profilePlateOutline(): PlateOutline {
  const size = machineFacts(DEFAULT_PRINTER_PROFILE).plateSizeMm;
  return size ? { width: size[0], depth: size[1] } : { radius: PLATE_RADIUS_MM };
}

export type OffPlateReport = { kind: 'polar' } | { kind: 'movable'; dx: number; dy: number; stillOutside: boolean };

type Box = { minX: number; maxX: number; minY: number; maxY: number };

const emptyBox = (): Box => ({ minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });

function grow(box: Box, x: number, y: number) {
  box.minX = Math.min(box.minX, x);
  box.maxX = Math.max(box.maxX, x);
  box.minY = Math.min(box.minY, y);
  box.maxY = Math.max(box.maxY, y);
}

/** Indices des dépôts de la pièce : sans la purge (type « custom ») quand le fichier distingue les types. */
function printedMoves(moves: GCodeMove[]): number[] {
  const all: number[] = [];
  const typed: number[] = [];
  moves.forEach((move, k) => {
    if (!move.extruding || k === 0) return;
    all.push(k);
    if (move.type !== 'custom') typed.push(k);
  });
  return typed.length ? typed : all;
}

const inside = (plate: PlateOutline, x: number, y: number) =>
  'radius' in plate
    ? Math.hypot(x, y) <= plate.radius + TOLERANCE_MM
    : Math.abs(x) <= plate.width / 2 + TOLERANCE_MM && Math.abs(y) <= plate.depth / 2 + TOLERANCE_MM;

function polarOutside(moves: GCodeMove[], printed: number[]): boolean {
  const tip = { r: 0, z: 0 };
  return printed.some((k) => {
    const move = moves[k];
    if (!move) return false;
    nozzleTipActive(move.x, move.z, (move.b * Math.PI) / 180, tip);
    return Math.abs(tip.r) > PLATE_RADIUS_MM + TOLERANCE_MM;
  });
}

/** Null quand toute la pièce est sur le plateau. */
export function findOffPlate(parsed: ParsedGCode, plate: PlateOutline): OffPlateReport | null {
  const printed = printedMoves(parsed.moves);
  if (parsed.kind === 'polar') return polarOutside(parsed.moves, printed) ? { kind: 'polar' } : null;
  const points = printed.flatMap((k) => parsed.moves[k] ?? []);
  if (points.every((p) => inside(plate, p.x, p.y))) return null;
  const box = emptyBox();
  points.forEach((p) => grow(box, p.x, p.y));
  const dx = -(box.minX + box.maxX) / 2;
  const dy = -(box.minY + box.maxY) / 2;
  return { kind: 'movable', dx, dy, stillOutside: !points.every((p) => inside(plate, p.x + dx, p.y + dy)) };
}

/** Une ligne de mouvement (G0 à G3) et la position (coordonnées du fichier) où elle amène la machine. */
interface MoveLine {
  line: number;
  x: number;
  y: number;
  /** Position avant la ligne. */
  fromX: number;
  fromY: number;
  /** La ligne écrit X ou Y. */
  hasXY: boolean;
  /** Coordonnées relatives (G91) : la ligne n'est jamais réécrite. */
  relative: boolean;
}

interface Scan {
  moves: MoveLine[];
  /** Lignes G92 qui redéfinissent X ou Y, et lignes G28. */
  resets: number[];
  homings: number[];
}

const WORD = (letter: string) => new RegExp(`${letter}\\s*([-+]?(?:\\d+\\.?\\d*|\\.\\d+))`, 'i');
const X_WORD = WORD('X');
const Y_WORD = WORD('Y');
const G_CODE = /^\s*(?:N\d+\s*)?G0*(\d+)(?![\d.])/i;

function codeOf(line: string): string {
  const semi = line.indexOf(';');
  return (semi >= 0 ? line.slice(0, semi) : line).replace(/\([^)]*\)/g, ' ');
}

const readAxis = (code: string, word: RegExp, current: number, relative: boolean) => {
  const match = word.exec(code)?.[1];
  if (match === undefined) return current;
  return relative ? current + Number(match) : Number(match);
};

/** Positions de chaque ligne de mouvement, modes G90/G91 suivis depuis le début. */
function scanLines(lines: string[]): Scan {
  const scan: Scan = { moves: [], resets: [], homings: [] };
  let x = 0;
  let y = 0;
  let relative = false;
  lines.forEach((raw, line) => {
    const code = codeOf(raw);
    const g = G_CODE.exec(code)?.[1];
    if (g === undefined) return;
    const num = Number(g);
    const hasXY = X_WORD.test(code) || Y_WORD.test(code);
    if (num === 90 || num === 91) relative = num === 91;
    else if (num === 28) scan.homings.push(line);
    else if (num === 92 && hasXY) scan.resets.push(line);
    else if (num <= 3) {
      const move = { line, fromX: x, fromY: y, hasXY, relative, x: 0, y: 0 };
      x = move.x = readAxis(code, X_WORD, x, relative);
      y = move.y = readAxis(code, Y_WORD, y, relative);
      scan.moves.push(move);
    }
  });
  return scan;
}

/** Dernière ligne à déplacer : le dernier dépôt, puis les mouvements de dégagement restés près de la pièce. */
function lastShiftedLine(scan: Scan, firstPrinted: number, lastPrinted: number): number {
  const box = emptyBox();
  for (const m of scan.moves) if (m.line >= firstPrinted && m.line <= lastPrinted) grow(box, m.x, m.y);
  const near = (m: MoveLine) =>
    m.x >= box.minX - END_MARGIN_MM &&
    m.x <= box.maxX + END_MARGIN_MM &&
    m.y >= box.minY - END_MARGIN_MM &&
    m.y <= box.maxY + END_MARGIN_MM;
  const homing = scan.homings.find((line) => line > lastPrinted) ?? Infinity;
  let end = lastPrinted;
  for (const move of scan.moves) {
    if (move.line <= lastPrinted) continue;
    if (move.line > homing || !near(move)) break;
    end = move.line;
  }
  return end;
}

/** Approche à réécrire : le dernier déplacement à vide XY avant le premier dépôt, s'il n'y a pas de dépôt entre eux. */
function approachLine(parsed: ParsedGCode, scan: Scan, firstMove: number): MoveLine | null {
  const byLine = new Map(scan.moves.map((m) => [m.line, m]));
  for (let k = firstMove - 1; k > 0; k--) {
    if (parsed.moves[k]?.extruding) return null;
    const move = byLine.get(parsed.lineIndex[k] ?? -1);
    if (move?.hasXY && !move.relative) return move;
  }
  return null;
}

function shiftLine(line: string, move: MoveLine, dx: number, dy: number, both: boolean): string {
  let out = line;
  if (both || X_WORD.test(codeOf(line))) out = setWord(out, 'X', (move.x + dx).toFixed(DIGITS));
  if (both || Y_WORD.test(codeOf(line))) out = setWord(out, 'Y', (move.y + dy).toFixed(DIGITS));
  return out;
}

export type RecenterResult = { ok: true; text: string } | { ok: false; error: string };

/** Première et dernière ligne à réécrire ; `travel` : approche à insérer quand le fichier n'en a pas. */
function shiftRange(parsed: ParsedGCode, scan: Scan, dx: number, dy: number) {
  const printed = printedMoves(parsed.moves);
  const firstMove = printed[0];
  const lastMove = printed[printed.length - 1];
  if (firstMove === undefined || lastMove === undefined) return null;
  const firstPrinted = parsed.lineIndex[firstMove] ?? 0;
  const lastPrinted = parsed.lineIndex[lastMove] ?? 0;
  const approach = approachLine(parsed, scan, firstMove);
  const first = scan.moves.find((m) => m.line === firstPrinted);
  const travel =
    approach || !first ? null : `G0 X${(first.fromX + dx).toFixed(DIGITS)} Y${(first.fromY + dy).toFixed(DIGITS)} ; apex: recentrage`;
  return { approach, travel, start: approach?.line ?? firstPrinted, end: lastShiftedLine(scan, firstPrinted, lastPrinted) };
}

/** Raison de refuser avant toute lecture du texte, sinon null. */
function refusal(parsed: ParsedGCode): string | null {
  if (parsed.kind === 'polar') return 'G-code polaire : une translation changerait la trajectoire.';
  return parsed.usesInches ? 'Fichier en pouces (G20) : recentrage non pris en charge.' : null;
}

type ShiftRange = NonNullable<ReturnType<typeof shiftRange>>;

/** Réécrit sur place les mouvements absolus compris entre la première et la dernière ligne. */
function shiftLines(lines: string[], scan: Scan, { approach, start, end }: ShiftRange, dx: number, dy: number) {
  for (const move of scan.moves) {
    const line = lines[move.line];
    if (line === undefined || move.relative || move.line < start || move.line > end) continue;
    lines[move.line] = shiftLine(line, move, dx, dy, move === approach);
  }
}

/** Texte du fichier avec l'impression translatée de (dx, dy) mm. */
export function recenterGCode(text: string, parsed: ParsedGCode, dx: number, dy: number): RecenterResult {
  const error = refusal(parsed);
  if (error) return { ok: false, error };
  const lines = text.split('\n');
  const scan = scanLines(lines);
  const range = shiftRange(parsed, scan, dx, dy);
  if (!range) return { ok: false, error: 'Aucun dépôt à recentrer.' };
  const { travel, start, end } = range;
  if (scan.resets.some((line) => line >= start && line <= end)) {
    return { ok: false, error: "Le fichier redéfinit l'origine X/Y (G92) pendant l'impression : recentrage impossible." };
  }
  shiftLines(lines, scan, range, dx, dy);
  if (travel) lines.splice(start, 0, text.includes('\r\n') ? `${travel}\r` : travel);
  return { ok: true, text: lines.join('\n') };
}
