import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/projectSave', () => ({ markProjectDirty: vi.fn() }));

import { markProjectDirty } from '@/utils/projectSave';
import {
  addProjectFiles,
  formatFileSize,
  getProjectInfo,
  removeProjectFile,
  resetProjectInfo,
  setProjectLicense,
  setProjectText,
  subscribeProjectInfo,
} from './projectInfo';

const file = (name: string, content = 'x') => new File([content], name);

describe('projectInfo', () => {
  beforeEach(() => {
    resetProjectInfo();
    vi.mocked(markProjectDirty).mockClear();
  });

  it('modifie un champ, notifie et marque le projet modifié', () => {
    const listener = vi.fn();
    const off = subscribeProjectInfo(listener);
    setProjectText('author', 'Ada');
    expect(getProjectInfo().author).toBe('Ada');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(markProjectDirty).toHaveBeenCalledTimes(1);
    off();
  });

  it('ne notifie pas quand la valeur ne change pas', () => {
    setProjectLicense('none');
    setProjectText('description', '');
    expect(markProjectDirty).not.toHaveBeenCalled();
  });

  it('ajoute sans doublon, puis retire un fichier', () => {
    addProjectFiles('photos', [file('a.png'), file('a.png'), file('b.png')]);
    expect(getProjectInfo().files.photos.map((f) => f.name)).toEqual(['a.png', 'b.png']);
    const first = getProjectInfo().files.photos[0];
    if (!first) throw new Error('fichier absent');
    removeProjectFile('photos', first.id);
    expect(getProjectInfo().files.photos.map((f) => f.name)).toEqual(['b.png']);
  });

  it('remet tout à vide sans marquer le projet modifié', () => {
    setProjectText('modelName', 'Vase');
    vi.mocked(markProjectDirty).mockClear();
    resetProjectInfo();
    expect(getProjectInfo().modelName).toBe('');
    expect(markProjectDirty).not.toHaveBeenCalled();
  });

  it('formate les tailles', () => {
    expect(formatFileSize(512)).toBe('512 o');
    expect(formatFileSize(1536)).toBe('1,5 Ko');
    expect(formatFileSize(3 * 1024 * 1024)).toBe('3,0 Mo');
  });
});
