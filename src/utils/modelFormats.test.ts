import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { parseAmf, parseObj, toModelFiles } from './modelFormats';

const OBJ = 'v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1/1/1 2/2/1 3/3/1 4/4/1\n';
const TRIANGLES_AT = 80;
const triangles = async (file: File | undefined) => new DataView(await (file as File).arrayBuffer()).getUint32(TRIANGLES_AT, true);

describe('formats de modèles', () => {
  it('lit un OBJ : faces à quatre côtés, indices comptés depuis la fin', () => {
    expect(parseObj(OBJ, 'carré').indices).toEqual([0, 1, 2, 0, 2, 3]);
    expect(parseObj('v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3 -2 -1', 'tri').indices).toEqual([0, 1, 2]);
  });

  it('lit un AMF : unité convertie en mm, un maillage par objet', () => {
    const vertex = (x: number) => `<vertex><coordinates><x>${x}</x><y>${x === 1 ? 1 : 0}</y><z>0</z></coordinates></vertex>`;
    const object = `<object id="1"><mesh><vertices>${vertex(0)}${vertex(1)}${vertex(2)}</vertices><volume><triangle><v1>0</v1><v2>1</v2><v3>2</v3></triangle></volume></mesh></object>`;
    const meshes = parseAmf(`<amf unit="inch">${object}${object}</amf>`, 'pièce');
    expect(meshes.map((m) => m.name)).toEqual(['pièce 1', 'pièce 2']);
    expect(meshes[0]?.positions).toEqual([0, 0, 0, 25.4, 25.4, 0, 50.8, 0, 0]);
    expect(meshes[0]?.indices).toEqual([0, 1, 2]);
  });

  it('convertit un OBJ en STL et laisse passer un STL', async () => {
    const [stl] = await toModelFiles(new File([OBJ], 'carré.obj'));
    expect(stl?.name).toBe('carré.stl');
    expect(await triangles(stl)).toBe(2);
    const native = new File(['solid'], 'a.stl');
    expect(await toModelFiles(native)).toEqual([native]);
  });

  it('sort les modèles d’une archive, et refuse celle qui n’en a pas', async () => {
    const zip = new JSZip();
    zip.file('dossier/carré.obj', OBJ);
    zip.file('dossier/b.stl', 'solid b');
    zip.file('__MACOSX/._b.stl', 'x');
    zip.file('lisez-moi.txt', 'x');
    const files = await toModelFiles(new File([await zip.generateAsync({ type: 'arraybuffer' })], 'lot.zip'));
    expect(files.map((f) => f.name).sort()).toEqual(['b.stl', 'carré.stl']);
    const empty = new File([await new JSZip().file('a.txt', 'x').generateAsync({ type: 'arraybuffer' })], 'vide.zip');
    await expect(toModelFiles(empty)).rejects.toThrow(/Aucun modèle/);
  });

  it('refuse un maillage dont les faces visent des sommets absents', async () => {
    await expect(toModelFiles(new File(['v 0 0 0\nf 1 2 3'], 'cassé.obj'))).rejects.toThrow(/Aucun maillage/);
  });
});
