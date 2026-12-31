import { CatalogItem } from '../models/catalog.model';

// A piece for the specs: what a test doesn't mention is irrelevant to it.
export function piece(overrides: Partial<CatalogItem> = {}): CatalogItem {
  const stock = overrides.stock ?? 5;
  return {
    id: 'PINT-101', title: 'Lluvia', artist: 'Inés Arrieta', price: 100, image: 'x.webp', department: 'art', category: 'painting',
    technique: 'Oil on canvas', size: '10 × 10 cm', kind: 'original', edits: [], rank: 0, stock, soldOut: stock === 0,
    ...overrides
  };
}
