// The store reads in two languages, each compiled as its own build under its
// own URL: Spanish at the root, English under /en. Prices are always in US
// dollars, exactly as Musa has them (decision D40).

export type LanguageId = 'es-419' | 'en-US';

export interface LanguageInfo {
  readonly id: LanguageId;
  // In the language itself.
  readonly nativeName: string;
  // In the language being read.
  readonly name: string;
  // For the header button.
  readonly short: string;
}

export const LANGUAGES: ReadonlyArray<LanguageInfo> = [
  { id: 'es-419', nativeName: 'Español', name: $localize`:@@language.es419:Spanish`, short: 'ES' },
  { id: 'en-US', nativeName: 'English', name: $localize`:@@language.enUS:English`, short: 'EN' }
];

export const DEFAULT_LANGUAGE: LanguageId = 'es-419';
export const CURRENCY = 'USD';

export function languageInfo(id: LanguageId): LanguageInfo {
  return LANGUAGES.find((language) => language.id === id) ?? LANGUAGES[0];
}

// The language a build serves, from its LOCALE_ID.
export function toLanguage(localeId: string): LanguageId {
  return LANGUAGES.find((language) => language.id === localeId)?.id ?? 'en-US';
}

export function languagePath(id: LanguageId): string {
  return id === DEFAULT_LANGUAGE ? '' : '/en';
}

const number = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

// "USD 1,450". The code goes in front of every price: a bare "$" means
// another currency in several of the countries Musa ships to.
export function formatMoney(usd: number): string {
  return `${CURRENCY} ${number.format(usd)}`;
}
