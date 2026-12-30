import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { createProjectRenderer } from './projectRenderer';
import { DEFAULT_ORBIT } from './threeMfThumbnail';

const TETRA = `<mesh><vertices><vertex x="0" y="0" z="0"/><vertex x="10" y="0" z="0"/><vertex x="0" y="10" z="0"/><vertex x="0" y="0" z="10"/></vertices>
<triangles><triangle v1="0" v2="2" v3="1"/><triangle v1="0" v2="1" v3="3"/><triangle v1="0" v2="3" v3="2"/><triangle v1="1" v2="2" v3="3"/></triangles></mesh>`;

async function project(mesh: string, picture = false): Promise<Uint8Array> {
  const zip = new JSZip();
  const objects = mesh ? `<object id="1" type="model">${mesh}</object>` : '';
  const items = mesh ? '<item objectid="1"/>' : '';
  zip.file('3D/3dmodel.model', `<model unit="millimeter"><resources>${objects}</resources><build>${items}</build></model>`);
  if (picture) zip.file('Metadata/plate_1.png', new Uint8Array([1, 2, 3]));
  return zip.generateAsync({ type: 'uint8array' });
}
const draw = (key: string) => ({ kind: 'draw', key, width: 60, height: 40, orbit: DEFAULT_ORBIT, smooth: false }) as const;

describe('lecture et rendu des projets', () => {
  it('dessine un projet lu ; ne sait rien d’un projet jamais lu', async () => {
    const renderer = createProjectRenderer();
    expect(renderer.draw(draw('a'))).toBeNull();
    expect((await renderer.load({ kind: 'load', key: 'a', bytes: await project(TETRA) })).status).toBe('model');
    expect(renderer.draw(draw('a'))?.some((v) => v > 0)).toBe(true);
  });

  it('distingue un projet sans modèle d’un fichier illisible, et rend l’image du fichier', async () => {
    const renderer = createProjectRenderer();
    expect(await renderer.load({ kind: 'load', key: 'v', bytes: await project('') })).toEqual({ status: 'empty', embedded: null });
    const pictured = await renderer.load({ kind: 'load', key: 'p', bytes: await project('', true) });
    expect([...(pictured.embedded ?? [])]).toEqual([1, 2, 3]);
    const broken = await renderer.load({ kind: 'load', key: 'x', bytes: new Uint8Array([9, 9, 9]) });
    expect(broken).toEqual({ status: 'unreadable', embedded: null });
  });

  it('ne garde que les deux derniers projets regardés', async () => {
    const renderer = createProjectRenderer();
    const bytes = await project(TETRA);
    await renderer.load({ kind: 'load', key: 'a', bytes });
    await renderer.load({ kind: 'load', key: 'b', bytes });
    renderer.draw(draw('a'));
    await renderer.load({ kind: 'load', key: 'c', bytes });
    expect([renderer.draw(draw('a')), renderer.draw(draw('b')), renderer.draw(draw('c'))].map((px) => px !== null)).toEqual([
      true,
      false,
      true,
    ]);
  });
});
