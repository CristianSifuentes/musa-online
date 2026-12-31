import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { categoryLabel, DEPARTMENTS } from '../../../../core/data/taxonomy';
import { Department, ProductCategory } from '../../../../core/models/catalog.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { MISSING_PHOTO } from '../../../../core/utils/assemble';
import { featureDesigner } from '../../../../core/utils/designers';
import { artistsIn } from '../../../../core/utils/listing.query';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';
import { SectionHeaderComponent } from '../../../../shared/components/section-header/section-header.component';
import { pieceCount } from '../../../../shared/utils/plurals';
import { BrandStripComponent } from '../../components/brand-strip/brand-strip.component';
import { DesignerCardComponent } from '../../components/designer-card/designer-card.component';

// The piece that pictures each department, and the editorial one.
const DEPARTMENT_PIECES: Record<Department, string> = { art: 'PINT-101', editions: 'GRAB-101', home: 'CER-101' };
const EDITORIAL_PIECE = 'ESC-101';

// Each artist with the craft they are pictured by.
const FEATURED_ARTISTS: ReadonlyArray<{ readonly name: string; readonly category: ProductCategory }> = [
  { name: 'Inés Arrieta', category: 'painting' },
  { name: 'Bruno Salcedo', category: 'sculpture' },
  { name: 'Daniel Montero', category: 'photography' },
  { name: 'Amara Solís', category: 'ceramics' }
];

const SELECTION = 8;

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SectionHeaderComponent, ProductCardComponent, DesignerCardComponent, BrandStripComponent],
  templateUrl: './home-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent {
  private readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  protected readonly wishlist = inject(WishlistService);

  protected readonly departments = DEPARTMENTS;
  protected readonly pieces = DEPARTMENT_PIECES;
  protected readonly editorialPiece = EDITORIAL_PIECE;
  protected readonly skeletons = Array.from({ length: SELECTION }, (_, i) => i);
  protected readonly size = computed(() => pieceCount(this.catalog.all().length));
  protected readonly artistNames = computed(() => artistsIn(this.catalog.all()));

  // One of each category in turn, those with units first: variety, not a list.
  protected readonly selection = computed(() => {
    const all = [...this.catalog.all()].sort((a, b) => Number(a.soldOut) - Number(b.soldOut) || a.rank - b.rank);
    const seen = new Map<string, number>();
    const turn = new Map(all.map((item) => {
      const position = seen.get(item.category) ?? 0;
      seen.set(item.category, position + 1);
      return [item.id, position] as const;
    }));
    return all.sort((a, b) => (turn.get(a.id) ?? 0) - (turn.get(b.id) ?? 0)).slice(0, SELECTION);
  });

  protected readonly designers = computed(() =>
    FEATURED_ARTISTS.flatMap((artist) => {
      const feature = featureDesigner(this.catalog.all(), artist.name);
      const piece = this.catalog.all().find((item) => item.artist === artist.name && item.category === artist.category);
      return feature ? [{ ...feature, image: piece?.image ?? feature.image, eyebrow: categoryLabel(artist.category) }] : [];
    })
  );

  protected photo(piece: string): string {
    return this.catalog.find(piece)?.image ?? MISSING_PHOTO;
  }
}
