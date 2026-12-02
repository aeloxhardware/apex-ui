/** Texte noir sur un filament clair, blanc sur un filament sombre (luminance relative approchée). */
export function labelColor(hex: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#14171c' : '#fff';
}
