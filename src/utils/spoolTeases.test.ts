import { describe, expect, it } from 'vitest';
import { keepPunctuation, SPOOL_TEASES, teaseDurationMs } from './spoolTeases';

const all = SPOOL_TEASES;
const [, mmu] = all;

describe('messages de la bobine sortie', () => {
  it('sont 111, tous différents', () => {
    expect(all).toHaveLength(111);
    expect(new Set(all).size).toBe(111);
  });
  it('se lisent en 4 secondes et tiennent dans l’infobulle', () => {
    // Les 3 premiers sont ceux de l’utilisateur, gardés mot pour mot.
    all.slice(3).forEach((text) => expect(text.length, text).toBeLessThanOrEqual(120));
    all.slice(0, 3).forEach((text) => expect(text.length, text).toBeLessThan(200));
  });
  it('restent 4 s, sauf la phrase sur le MMU : 6 s', () => {
    const longer = all.filter((text) => teaseDurationMs(text) !== 4000);
    expect(longer).toHaveLength(1);
    expect(longer[0]).toContain('Sortir la bobine du MMU');
    expect(teaseDurationMs(longer[0])).toBe(6000);
  });
  it('donnent le bon nombre quand l’un d’eux annonce la réserve', () => {
    const boast = all.find((text) => text.includes('messages en réserve'));
    expect(boast).toContain(`${all.length} messages`);
    expect((all.length * 4) / 60).toBeGreaterThan(7);
  });
  it('utilisent l’écriture chimique', () => {
    expect(mmu).toContain("d'O₂ au lieu");
    expect(mmu).toContain('de CO₂,');
    all.forEach((text) => expect(text).not.toContain('²'));
  });
  it('n’ont jamais un signe de ponctuation seul en début de ligne', () => {
    expect(keepPunctuation('« Oui » ? Non : si !')).toBe('«\u00a0Oui\u00a0»\u00a0? Non\u00a0: si\u00a0!');
    all.forEach((text) => expect(text).not.toMatch(/ [?!:;»]/));
  });
});
