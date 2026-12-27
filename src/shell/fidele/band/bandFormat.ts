import type { TiltSection } from './bandModel';

/** Nombre à la française : virgule décimale, milliers séparés, vrai signe moins. */
export function formatNumber(value: number, digits = 0): string {
  const rounded = Number(value.toFixed(digits));
  const text = Math.abs(rounded).toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return rounded < 0 ? `−${text}` : text;
}

export function sectionLabel(section: TiltSection): string {
  if (section.variable) return 'Inclinaison variable';
  return `Inclinaison ${formatNumber((section.min + section.max) / 2)}°`;
}

/** « couches 1 à 103 », « point 5 » ; une section variable ajoute son étendue en degrés. */
export function sectionRange(section: TiltSection, unit: 'layer' | 'point'): string {
  const word = unit === 'layer' ? 'couche' : 'point';
  const ranks =
    section.first === section.last
      ? `${word} ${formatNumber(section.first + 1)}`
      : `${word}s ${formatNumber(section.first + 1)} à ${formatNumber(section.last + 1)}`;
  return section.variable ? `${formatNumber(section.min)}° à ${formatNumber(section.max)}°, ${ranks}` : ranks;
}

export function speedLabel(speed: number): string {
  return `${speed.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}×`;
}
