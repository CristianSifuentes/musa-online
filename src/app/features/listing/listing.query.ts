import { CatalogItem, Department, ProductCategory, ProductEdit } from '../../core/catalog/catalog.model';
import { categoryLabel } from '../../core/catalog/taxonomy';

export type ListingSort = 'featured' | 'price-asc' | 'price-desc';

export const LISTING_SORTS: ReadonlyArray<{ readonly id: ListingSort; readonly label: string }> = [
  { id: 'featured', label: $localize`:@@sort.featured:Featured` },
  { id: 'price-asc', label: $localize`:@@sort.priceAsc:Price: low to high` },
  { id: 'price-desc', label: $localize`:@@sort.priceDesc:Price: high to low` }
];

export interface ListingQuery {
  readonly department: Department | null;
  readonly category: ProductCategory | null;
  readonly artist: string | null;
  readonly edit: ProductEdit | null;
  readonly search: string;
  readonly sort: ListingSort;
}

export const EVERYTHING: ListingQuery = { department: null, category: null, artist: null, edit: null, search: '', sort: 'featured' };

export function isListingSort(value: unknown): value is ListingSort {
  return LISTING_SORTS.some((sort) => sort.id === value);
}

// Everything a listing page shows, from one pure function: the department and
// search narrow the pool; category, artist and edit filter it; sort orders it.
export function queryCatalog(items: readonly CatalogItem[], query: ListingQuery): CatalogItem[] {
  const words = normalize(query.search).split(/\s+/).filter(Boolean);
  const results = items.filter((item) => {
    const text = normalize(`${item.title} ${item.artist} ${item.technique} ${categoryLabel(item.category)} ${item.id}`);
    return (
      (query.department === null || item.department === query.department) &&
      (query.category === null || item.category === query.category) &&
      (query.artist === null || item.artist === query.artist) &&
      (query.edit === null || item.edits.includes(query.edit)) &&
      words.every((word) => text.includes(word))
    );
  });

  return results.sort((a, b) => {
    switch (query.sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      default:
        return a.rank - b.rank;
    }
  });
}

// Artists in the current pool, alphabetically, so the filter never offers one
// that leads to an empty page.
export function artistsIn(items: readonly CatalogItem[]): string[] {
  return [...new Set(items.map((item) => item.artist))].sort((a, b) => a.localeCompare(b));
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}
