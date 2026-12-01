import { describe, expect, it } from 'vitest';
import { DEFAULT_PRINTER_PROFILE, engineMachineProfile, machineFacts } from './machineProfile';

// Décision de l'utilisateur (2026-12-01) : l'Aetheris-4 devient une machine XYZAB (limites #97 et #98 du moteur).
describe('Aetheris-4 XYZAB : machine_profile envoyé au moteur', () => {
  const mp = engineMachineProfile(DEFAULT_PRINTER_PROFILE);

  it('déclare la tête A puis B, sans axe imposé par la position', () => {
    expect(machineFacts(DEFAULT_PRINTER_PROFILE).kinematics).toBe('head-ab');
    expect(mp.kinematics).toBe('head-ab');
    expect(mp.rotation_axes).toEqual([
      { axis: [1, 0, 0], angle_range_deg: [-180, 180] },
      { axis: [0, 1, 0], angle_range_deg: [-180, 180] },
    ]);
    expect(mp.position_coupled_axes).toEqual([]);
    expect(mp.radial_direction).toBeNull();
  });

  it("plateau carré, pivot-pointe, enveloppe de tête à la place du modèle 3D de l'ancienne tête", () => {
    expect(mp.platform_size).toEqual([220, 220]);
    expect(mp.platform_radius).toBe(110);
    expect(mp.pivot_to_tip).toBe(40);
    expect(mp.toolhead_id).toBe('');
    expect(mp.toolhead_envelope).toMatchObject({ body_radius: 25 });
  });

  it('refuse un profil XYZAB incomplet au lieu de deviner', () => {
    const broken = JSON.parse(JSON.stringify(DEFAULT_PRINTER_PROFILE));
    delete broken.apex.plate_size_mm;
    expect(() => engineMachineProfile(broken)).toThrow(/taille du plateau/);
  });
});
