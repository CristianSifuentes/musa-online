import { describe, expect, it } from 'vitest';
import { PIECES } from '../data/pieces';
import { CATEGORIES } from '../data/taxonomy';
import { kindLabel } from '../models/catalog.model';
import { assemble, MISSING_PHOTO, ShopProduct } from './assemble';

const product = (overrides: Partial<ShopProduct> = {}): ShopProduct => ({ code: 'PINT-101', name: 'Lluvia sobre Coyoacán', category: 'Pintura', price: 1450, stock: 1, ...overrides });

describe('assemble', () => {
  it('joins what Musa knows with the piece’s record and photo', () => {
    const [item] = assemble([product()], new Set(['PINT-101']), false);
    expect(item).toMatchObject({
      id: 'PINT-101', title: 'Lluvia sobre Coyoacán', artist: 'Inés Arrieta', price: 1450, stock: 1, soldOut: false,
      department: 'art', category: 'painting', kind: 'original', edits: ['unique'], image: 'assets/pieces/PINT-101.webp'
    });
  });

  it('never shows a piece without a record, a known category or a photo', () => {
    const photos = new Set(['PINT-101', 'PINT-001']);
    expect(assemble([product({ code: 'PINT-001' })], photos, false)).toEqual([]);
    expect(assemble([product({ category: 'Libros de Arte' })], photos, false)).toEqual([]);
    expect(assemble([product({ code: 'PINT-102' })], photos, false)).toEqual([]);
  });

  it('shows a grey panel for a missing photo only while developing', () => {
    expect(assemble([product({ code: 'PINT-102' })], new Set(), true)[0].image).toBe(MISSING_PHOTO);
  });

  it('is sold out with no units left, and a gift up to USD 150', () => {
    const [print] = assemble([product({ code: 'GRAB-103', category: 'Grabado y Serigrafía', price: 150, stock: 0 })], new Set(), true);
    expect(print).toMatchObject({ soldOut: true, edits: ['gifts'], department: 'editions' });
  });
});

describe('the pieces’ records', () => {
  it('cover the 24 pieces, and every edition says how many', () => {
    expect(Object.keys(PIECES)).toHaveLength(24);
    for (const record of Object.values(PIECES)) {
      expect(record.artist && record.technique && record.size).toBeTruthy();
      expect(record.kind === 'edition').toBe(record.editionSize !== undefined);
    }
    expect(kindLabel(PIECES['ESC-101'])).toBe('Edition of 5');
  });

  it('every category belongs to one department and one Musa category', () => {
    expect(new Set(CATEGORIES.map((category) => category.musa)).size).toBe(CATEGORIES.length);
  });
});
