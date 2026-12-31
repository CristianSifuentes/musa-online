import { CatalogItem, ProductCategory } from '../models/catalog.model';

export interface DesignerFeature {
  readonly name: string;
  readonly image: string;
  // Lowest price across the designer's pieces.
  readonly from: number;
}

// What best represents an artist on a tile: a painting first, then
// sculpture and photography; a poster is the last resort.
const SIGNATURE_ORDER: readonly ProductCategory[] = ['painting', 'sculpture', 'photography', 'prints', 'ceramics', 'homeware', 'illustration'];

// Pictures a designer with its most representative piece (first within the
// best category), and its entry price. Null when the designer has no pieces.
export function featureDesigner(items: readonly CatalogItem[], name: string): DesignerFeature | null {
  const pieces = items.filter((item) => item.artist === name);
  if (!pieces.length) {
    return null;
  }
  const signature = [...pieces].sort(
    (a, b) =>
      SIGNATURE_ORDER.indexOf(a.category) - SIGNATURE_ORDER.indexOf(b.category) || a.rank - b.rank
  )[0];
  return { name, image: signature.image, from: Math.min(...pieces.map((item) => item.price)) };
}
