// Formats de modèles que la scène ne charge pas elle-même (OBJ, AMF, 3MF, archive Zip) : convertis en STL, qui suit le même chemin que
// tout import (unité, emplacement libre, historique). Logique pure, sans Babylon. Comme dans OrcaSlicer, un OBJ est lu Z vers le haut, en mm.
import JSZip from 'jszip';
import { printerStlBytes, readThreeMf, type ThreeMfMesh } from './threeMfRead';

/** Lus tels quels par la scène. */
const NATIVE = /\.(stl|glb|gltf)$/i;
const MODEL = /\.(stl|glb|gltf|obj|amf|3mf)$/i;
const AMF_UNIT_MM: Record<string, number> = { millimeter: 1, inch: 25.4, feet: 304.8, meter: 1000, micron: 0.001 };

const baseName = (path: string) => path.split(/[/\\]/).pop() ?? path;
const stem = (path: string) => baseName(path).replace(/\.[^.]+$/, '');

/** Numéro de sommet d'un OBJ : à partir de 1, ou compté depuis la fin s'il est négatif. */
const objIndex = (token: string, count: number) => {
  const i = parseInt(token, 10);
  return i < 0 ? count + i : i - 1;
};

export function parseObj(text: string, name: string): ThreeMfMesh {
  const positions: number[] = [];
  const indices: number[] = [];
  for (const line of text.replace(/\\\r?\n/g, ' ').split(/\r?\n/)) {
    const [kind, ...fields] = line.trim().split(/\s+/);
    if (kind === 'v') positions.push(...[0, 1, 2].map((k) => Number(fields[k])));
    if (kind !== 'f') continue;
    const face = fields.map((token) => objIndex(token, positions.length / 3));
    for (let k = 1; k + 1 < face.length; k++) indices.push(face[0] as number, face[k] as number, face[k + 1] as number);
  }
  return { name, positions, indices };
}

const numbersOf = (xml: string, tags: readonly string[]) =>
  tags.map((tag) => Number(new RegExp(`<${tag}>\\s*([^<]+?)\\s*</${tag}>`).exec(xml)?.[1]));

/** Un maillage par objet de l'AMF (ses volumes réunis) ; les placements de la « constellation » ne sont pas repris. */
export function parseAmf(xml: string, name: string): ThreeMfMesh[] {
  const scale = AMF_UNIT_MM[/<amf\b[^>]*\bunit="([^"]*)"/i.exec(xml)?.[1] ?? 'millimeter'] ?? 1;
  const objects = [...xml.matchAll(/<object\b[\s\S]*?<\/object>/g)].map((m) => m[0]);
  return objects.map((object, i) => ({
    name: objects.length > 1 ? `${name} ${i + 1}` : name,
    positions: [...object.matchAll(/<coordinates>[\s\S]*?<\/coordinates>/g)].flatMap((m) =>
      numbersOf(m[0], ['x', 'y', 'z']).map((v) => v * scale),
    ),
    indices: [...object.matchAll(/<triangle>[\s\S]*?<\/triangle>/g)].flatMap((m) => numbersOf(m[0], ['v1', 'v2', 'v3'])),
  }));
}

/** Un AMF peut être un XML, ou ce même XML dans un zip. */
async function amfText(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return new TextDecoder().decode(bytes);
  const zip = await JSZip.loadAsync(bytes);
  const entry = Object.values(zip.files).find((f) => /\.amf$/i.test(f.name)) ?? Object.values(zip.files)[0];
  return entry ? entry.async('string') : '';
}

/** Vrai si tous les triangles désignent des sommets qui existent. */
function isSound({ positions, indices }: ThreeMfMesh): boolean {
  const count = positions.length / 3;
  const inRange = Array.from(indices).every((i) => Number.isInteger(i) && i >= 0 && i < count);
  return indices.length > 0 && inRange && Array.from(positions).every(Number.isFinite);
}

function toStlFiles(meshes: ThreeMfMesh[], source: string): File[] {
  const sound = meshes.filter(isSound);
  if (sound.length === 0) throw new Error(`Aucun maillage lisible dans ${source}.`);
  return sound.map((mesh) => new File([printerStlBytes(mesh) as BlobPart], `${mesh.name}.stl`, { type: 'model/stl' }));
}

async function unzip(file: File): Promise<File[]> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const models = Object.values(zip.files).filter((f) => !f.dir && MODEL.test(f.name) && !f.name.startsWith('__MACOSX/'));
  if (models.length === 0) throw new Error(`Aucun modèle dans ${file.name}.`);
  const files = await Promise.all(models.map(async (f) => new File([await f.async('blob')], baseName(f.name))));
  return (await Promise.all(files.map(toModelFiles))).flat();
}

/** Le fichier en modèles que la scène sait charger ; lève une erreur s'il n'en contient aucun. */
export async function toModelFiles(file: File): Promise<File[]> {
  if (NATIVE.test(file.name)) return [file];
  if (/\.zip$/i.test(file.name)) return unzip(file);
  const name = stem(file.name);
  if (/\.obj$/i.test(file.name)) return toStlFiles([parseObj(await file.text(), name)], file.name);
  if (/\.amf$/i.test(file.name)) return toStlFiles(parseAmf(await amfText(file), name), file.name);
  if (/\.3mf$/i.test(file.name)) return toStlFiles(await readThreeMf(new Uint8Array(await file.arrayBuffer()), name), file.name);
  throw new Error(`Format non pris en charge : ${file.name}.`);
}
