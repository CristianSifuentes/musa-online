// The two axes every piece is organized by: a department (Vestra's Women,
// Men and Kids) and a category, which is Musa's own.
export type Department = 'art' | 'editions' | 'home';
export type ProductCategory = 'painting' | 'sculpture' | 'photography' | 'prints' | 'illustration' | 'ceramics' | 'homeware';
// Ways to browse that cut across categories.
export type ProductEdit = 'unique' | 'gifts';
// What the buyer is getting: the question people ask when buying art online.
export type PieceKind = 'original' | 'edition' | 'print' | 'handmade';

export interface CatalogItem {
  // Musa's product code: it also names the photo and the piece's record.
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  // US dollars, exactly as Musa has it.
  readonly price: number;
  // Units left in Musa.
  readonly stock: number;
  readonly image: string;
  readonly department: Department;
  readonly category: ProductCategory;
  readonly technique: string;
  readonly size: string;
  readonly kind: PieceKind;
  // How many were made; only for an edition.
  readonly editionSize?: number;
  readonly edits: readonly ProductEdit[];
  // Position in the collection, Musa's order.
  readonly rank: number;
  readonly soldOut: boolean;
}

// "Original", "Edition of 5": on the card and the piece's page.
export function kindLabel(item: Pick<CatalogItem, 'kind' | 'editionSize'>): string {
  switch (item.kind) {
    case 'original':
      return $localize`:@@kind.original:Original, one of a kind`;
    case 'edition':
      return $localize`:@@kind.edition:Edition of ${item.editionSize ?? 0}:size:`;
    case 'print':
      return $localize`:@@kind.print:Open edition print`;
    case 'handmade':
      return $localize`:@@kind.handmade:Handmade`;
  }
}
