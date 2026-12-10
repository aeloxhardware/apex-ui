import { afterEach, describe, expect, it, vi } from 'vitest';
import { onApex } from '@/events/apexEvents';
import { readProjectGCode, showProjectGCode } from './projectGCode';
import { setProjectGCodeSaved } from './projectGCodePrefs';
import { saveProject, setProjectGCodeProvider } from './projectSave';
import { buildThreeMf } from './threeMf';

vi.mock('@/utils/spaceStash', () => ({ stashPeekBytes: async () => null, stashPeekText: async () => null }));

describe('G-code du projet', () => {
  afterEach(() => {
    setProjectGCodeProvider(null);
    setProjectGCodeSaved(true);
    vi.unstubAllGlobals();
  });

  it('relit ce que l’enregistrement a écrit, nom compris', async () => {
    const bytes = await buildThreeMf({ parts: [], gcode: { name: 'piece.gcode', text: 'G1 X1' } });
    const file = await readProjectGCode(bytes, 'Projet');
    expect(file?.name).toBe('piece.gcode');
    expect(await file?.text()).toBe('G1 X1');
  });

  it('répond null pour un projet sans G-code', async () => {
    expect(await readProjectGCode(await buildThreeMf({ parts: [] }), 'Projet')).toBeNull();
  });

  const save = async () => {
    const write = vi.fn(async (_project: { bytes: Uint8Array }) => ({ path: 'x' }));
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProject: write } }));
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => resolve(buildThreeMf({ parts: [] }), 'a.stl'));
    setProjectGCodeProvider(async () => ({ name: 'a.gcode', text: 'G1' }));
    await saveProject();
    off();
    return readProjectGCode(write.mock.calls[0]?.[0].bytes ?? new Uint8Array(), 'Projet');
  };

  it('l’écrit dans le projet par défaut, pas quand le réglage est désactivé', async () => {
    expect(await save()).not.toBeNull();
    setProjectGCodeSaved(false);
    expect(await save()).toBeNull();
  });

  it('sans Prévisualisation à l’écoute : retirer réussit, charger échoue', async () => {
    vi.stubGlobal('window', new EventTarget());
    expect(await showProjectGCode(null)).toBe(true);
    expect(await showProjectGCode(new File(['G1'], 'a.gcode'))).toBe(false);
  });
});
