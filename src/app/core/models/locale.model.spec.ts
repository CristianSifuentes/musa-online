import { describe, expect, it } from 'vitest';
import { formatMoney } from '../../shared/utils/money';
import { languagePath, toLanguage } from './locale.model';

describe('locale', () => {
  it('shows prices exactly as Musa has them, always saying the currency', () => {
    expect(formatMoney(1450)).toBe('USD 1,450');
    expect(formatMoney(12.5)).toBe('USD 12.5');
  });

  it('serves Spanish at the root and English under /en', () => {
    expect(languagePath('es-419')).toBe('');
    expect(languagePath('en-US')).toBe('/en');
    expect(toLanguage('es-419')).toBe('es-419');
    expect(toLanguage('fr')).toBe('en-US');
  });
});
