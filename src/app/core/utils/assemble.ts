import { PieceRecord, PIECES } from '../data/pieces';
import { CATEGORIES, GIFT_LIMIT } from '../data/taxonomy';
import { CatalogItem, ProductEdit } from '../models/catalog.model';

// A piece as Musa's shop API returns it (GET /api/shop/products).
export interface ShopProduct {
  readonly code: string;
  readonly name: string;
  readonly category: string;
  readonly price: number;
  readonly stock: number;
}

// Joins what Musa knows (name, price, units) with the piece's record and
// photo. A piece without a record or a photo isn't shown: buyers would have
// no way to trust it. While developing, a missing photo is a grey panel.
export function assemble(
  products: readonly ShopProduct[],
  photos: ReadonlySet<string>,
  showWithoutPhoto: boolean,
  records: Readonly<Record<string, PieceRecord>> = PIECES
): CatalogItem[] {
  return products.flatMap((product, rank) => {
    const record = records[product.code];
    const category = CATEGORIES.find((candidate) => candidate.musa === product.category);
    const hasPhoto = photos.has(product.code);
    if (!record || !category || !(hasPhoto || showWithoutPhoto)) {
      return [];
    }
    const edits: ProductEdit[] = [
      ...(record.kind === 'original' ? (['unique'] as const) : []),
      ...(product.price <= GIFT_LIMIT ? (['gifts'] as const) : [])
    ];
    return [
      {
        ...record,
        id: product.code,
        title: product.name,
        price: product.price,
        stock: product.stock,
        image: hasPhoto ? `assets/pieces/${product.code}.webp` : MISSING_PHOTO,
        department: category.department,
        category: category.id,
        edits,
        rank,
        soldOut: product.stock <= 0
      }
    ];
  });
}

export const MISSING_PHOTO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 3 4'%3E%3Cpath fill='%23d8d8d8' d='M0 0h3v4H0z'/%3E%3C/svg%3E";
