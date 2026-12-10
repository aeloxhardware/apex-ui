import { describe, expect, it } from 'vitest';
import { projectTitle } from './projectTitle';

describe('projectTitle', () => {
  it('montre le chemin seul quand le projet est enregistré', () => {
    expect(projectTitle('C:/p/a.3mf', false).label).toBe('C:/p/a.3mf');
  });

  it('ajoute une astérisque quand le projet est modifié, avec ou sans fichier', () => {
    expect(projectTitle('C:/p/a.3mf', true).label).toBe('C:/p/a.3mf *');
    expect(projectTitle(null, true).label).toBe('Sans titre *');
    expect(projectTitle(null, true).tooltip).toContain('astérisque');
  });
});
