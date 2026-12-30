const regionNames = new Intl.DisplayNames(['fr'], { type: 'region' });

/** Pays d'un drapeau emoji (deux indicateurs régionaux) : nom en français et lien Google Earth ; 🌍 : le globe entier. */
export function flagInfo(flag: string): { name: string; url: string } {
  const letters = [...flag]
    .map((c) => (c.codePointAt(0) ?? 0) - 0x1f1e6)
    .filter((n) => n >= 0 && n < 26)
    .map((n) => String.fromCharCode(65 + n))
    .join('');
  const name = letters.length === 2 ? regionNames.of(letters) : undefined;
  if (!name) return { name: 'Monde entier', url: 'https://earth.google.com/web/' };
  return { name, url: `https://earth.google.com/web/search/${encodeURIComponent(name)}` };
}
