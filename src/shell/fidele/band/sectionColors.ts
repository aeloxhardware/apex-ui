import type { TiltSection } from './bandModel';

/** Teintes douces des sections, dans l'ordre ; le gris est réservé à l'inclinaison variable. */
const SECTION_COLORS = ['#c2b280', '#9fb09c', '#a79fb8', '#b89d94', '#b7b4a3', '#b39cab', '#a8ab86', '#c0a684'];
const VARIABLE_COLOR = '#8d909a';

export const sectionColor = (section: TiltSection, index: number) =>
  section.variable ? VARIABLE_COLOR : (SECTION_COLORS[index % SECTION_COLORS.length] ?? VARIABLE_COLOR);
