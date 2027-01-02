/** Icônes des motifs de Creality Print (AGPL-3.0, `lib/icons/creality/NOTICE.md`), par clé de `sparse_infill_pattern`. */
const FILES = import.meta.glob<string>('./*.svg', { query: '?raw', import: 'default', eager: true });

/** Les verts de Creality deviennent l'orange d'Apex, comme pour les icônes d'Orca. */
const GREEN = /#(?:17cc5f|15c059|31b063)\b|rgb\(23, 204, 95\)/gi;

/** Quelques fichiers n'ont qu'une taille, sans repère : il leur en faut un pour changer d'échelle. */
const scalable = (svg: string) =>
  svg.includes('viewBox') ? svg : svg.replace(/width="([\d.]+)px" height="([\d.]+)px"/, 'viewBox="0 0 $1 $2"');

/** Adresse `data:` de l'icône d'un motif ; `null` s'il n'en a pas. */
export function patternIconSrc(pattern: string): string | null {
  const svg = FILES[`./${pattern}.svg`];
  return svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(scalable(svg).replace(GREEN, '#f59e0b'))}` : null;
}
