import { expect, it } from 'vitest';
import { flagInfo } from './flagInfo';

it('nomme le pays d’un drapeau, et le globe à défaut', () => {
  expect(flagInfo('🇫🇷')).toEqual({ name: 'France', url: 'https://earth.google.com/web/search/France' });
  expect(flagInfo('🌍')).toEqual({ name: 'Monde entier', url: 'https://earth.google.com/web/' });
});
