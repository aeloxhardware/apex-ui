import { describe, expect, it } from 'vitest';
import { surfaceDiagnosticMessage } from './surfaceDiagnostic';

const END =
  'du volume calculé sur la surface. Lancez les procédures de réparation automatique du maillage triangulé et assurez-vous que le fichier est complet et fermé.';

// Textes de référence : sortie de `core/surface_message.py` du moteur pour les mêmes nombres.
describe('refus « surface incohérente »', () => {
  it('cite les défauts constatés, du plus grave au moins grave, accordés en nombre', () => {
    const diagnostic = {
      surface_holes: 3,
      surface_flipped_edges: 3,
      self_intersections: 1,
      surface_nonmanifold_edges: 1,
      surface_duplicate_faces: 2,
      sign_conflicts: 1234567,
      volume_pct: 42.4,
    };
    expect(surfaceDiagnosticMessage(diagnostic)).toBe(
      "Erreur de tétraédralisation : la surface du modèle présente des trous, une face retournée, une auto-intersection, une arête partagée par plus de deux faces et des faces en double, au-delà du seuil de tolérance, pour un total de 1\u202f234\u202f567 points incohérents, et un maillage volumique d'environ 42 % " +
        END,
    );
  });

  it('dit « un défaut de surface » quand aucun défaut précis n’est identifié', () => {
    expect(surfaceDiagnosticMessage({ ambiguous_points: 1, volume_pct: 7 })).toBe(
      "Erreur de tétraédralisation : la surface du modèle présente un défaut de surface, au-delà du seuil de tolérance, pour un total de 1 point incohérent, et un maillage volumique d'environ 7 % " +
        END,
    );
  });

  it('rend null sans les nombres attendus : le message du moteur sert alors', () => {
    expect(surfaceDiagnosticMessage(null)).toBeNull();
    expect(surfaceDiagnosticMessage({ surface_holes: 2 })).toBeNull();
  });
});
