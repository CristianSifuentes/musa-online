import { describe, expect, it } from 'vitest';
import { piece } from '../../core/catalog/testing';
import { EVERYTHING, artistsIn, isListingSort, queryCatalog } from './listing.query';

const items = [
  piece({ id: 'PINT-101', title: 'Lluvia sobre Coyoacán', price: 1450, rank: 0, edits: ['unique'] }),
  piece({ id: 'GRAB-101', title: 'Colibrí negro', artist: 'Tomás Quiroga', technique: 'Linocut', price: 120, rank: 1, department: 'editions', category: 'prints', edits: ['gifts'] }),
  piece({ id: 'CER-103', title: 'Arena', artist: 'Lucía Berumen', price: 75, rank: 2, department: 'home', category: 'ceramics', edits: ['gifts'] })
];
const ids = (query: Partial<typeof EVERYTHING>) => queryCatalog(items, { ...EVERYTHING, ...query }).map((item) => item.id);

describe('queryCatalog', () => {
  it('keeps Musa’s order unless asked for a price order', () => {
    expect(ids({})).toEqual(['PINT-101', 'GRAB-101', 'CER-103']);
    expect(ids({ sort: 'price-asc' })).toEqual(['CER-103', 'GRAB-101', 'PINT-101']);
    expect(ids({ sort: 'price-desc' })[0]).toBe('PINT-101');
  });

  it('filters by department, category, artist and edit', () => {
    expect(ids({ department: 'home' })).toEqual(['CER-103']);
    expect(ids({ category: 'prints' })).toEqual(['GRAB-101']);
    expect(ids({ artist: 'Lucía Berumen' })).toEqual(['CER-103']);
    expect(ids({ edit: 'gifts' })).toEqual(['GRAB-101', 'CER-103']);
  });

  it('searches title, artist, technique, category and code, without accents and in any order', () => {
    expect(ids({ search: 'coyoacan' })).toEqual(['PINT-101']);
    expect(ids({ search: 'tomas linocut' })).toEqual(['GRAB-101']);
    expect(ids({ search: 'negro colibri' })).toEqual(['GRAB-101']);
    expect(ids({ search: 'ceramics' })).toEqual(['CER-103']);
    expect(ids({ search: 'cer-103' })).toEqual(['CER-103']);
    expect(ids({ search: 'reloj' })).toEqual([]);
  });

  it('doesn’t change the catalog, and lists artists once and in order', () => {
    const before = items.map((item) => item.id);
    ids({ sort: 'price-asc' });
    expect(items.map((item) => item.id)).toEqual(before);
    expect(artistsIn([...items, items[0]])).toEqual(['Inés Arrieta', 'Lucía Berumen', 'Tomás Quiroga']);
  });

  it('ignores a sort it doesn’t know', () => {
    expect(isListingSort('newest')).toBe(false);
  });
});
