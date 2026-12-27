import { describe, expect, it } from 'vitest';
import { groupKey, parseFoldedGroups, toggled } from './foldedGroups';

describe('catégories repliées', () => {
  it('replie puis déplie une catégorie sans toucher aux autres', () => {
    const key = groupKey('Supports', 'Filament de support');
    expect(toggled(['a'], key)).toEqual(['a', key]);
    expect(toggled(['a', key], key)).toEqual(['a']);
  });

  it('relit la préférence et ignore ce qui est illisible', () => {
    expect(parseFoldedGroups('["a",3]')).toEqual(['a']);
    expect(parseFoldedGroups('{"a":1}')).toEqual([]);
    expect(parseFoldedGroups('pas du json')).toEqual([]);
    expect(parseFoldedGroups(null)).toEqual([]);
  });
});
