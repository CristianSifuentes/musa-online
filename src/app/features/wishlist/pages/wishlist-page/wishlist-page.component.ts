import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS } from '../../../../core/data/taxonomy';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { ProductCarouselComponent } from '../../../../shared/components/product-carousel/product-carousel.component';
import { WishlistCardComponent } from '../../components/wishlist-card/wishlist-card.component';

type WishlistFilter = 'all' | 'available' | 'sold-out';

const FILTERS: ReadonlyArray<{ readonly id: WishlistFilter; readonly label: string; readonly test: (item: CatalogItem) => boolean }> = [
  { id: 'all', label: $localize`:@@listing.all:All`, test: () => true },
  { id: 'available', label: $localize`:@@wishlist.filter.available:Available`, test: (item) => !item.soldOut },
  { id: 'sold-out', label: $localize`:@@product.soldOut:Sold out`, test: (item) => item.soldOut }
];

const UNDO_MS = 6000;
const RECOMMENDED_COUNT = 12;

// Everything you saved in this browser, most recent first, each piece ready to
// be added to the bag from its card.
@Component({
  selector: 'app-wishlist-page',
  imports: [RouterLink, BreadcrumbComponent, WishlistCardComponent, ProductCarouselComponent],
  templateUrl: './wishlist-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WishlistPageComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  protected readonly wishlist = inject(WishlistService);

  protected readonly homeLabel = $localize`:@@breadcrumb.home:Home`;
  protected readonly wishlistLabel = $localize`:@@nav.wishlist:Wishlist`;
  protected readonly basedOnWishlist = $localize`:@@wishlist.basedOn:Based on your wishlist`;
  protected readonly collection = $localize`:@@section.collection:The collection`;
  protected readonly departments = DEPARTMENTS;
  protected readonly skeletons = Array.from({ length: 4 }, (_, i) => i);
  protected readonly filter = signal<WishlistFilter>('all');
  protected readonly removed = signal<{ readonly item: CatalogItem; readonly index: number } | null>(null);

  // Saved pieces that still exist in the catalog, most recent first.
  protected readonly saved = computed(() =>
    this.wishlist.items().flatMap((id) => {
      const item = this.catalog.find(id);
      return item ? [item] : [];
    })
  );

  protected readonly filters = computed(() =>
    FILTERS.map((option) => ({ ...option, count: this.saved().filter(option.test).length }))
  );

  protected readonly visible = computed(() => {
    const active = FILTERS.find((option) => option.id === this.filter()) ?? FILTERS[0];
    return this.saved().filter(active.test);
  });

  // Pieces from the departments you save from, not already saved and with
  // units left; from the whole collection when the wishlist is empty.
  protected readonly recommended = computed(() => {
    const saved = this.saved();
    const ids = new Set(saved.map((item) => item.id));
    const departments = new Set(saved.map((item) => item.department));
    return this.catalog
      .all()
      .filter((item) => !ids.has(item.id) && !item.soldOut && (!departments.size || departments.has(item.department)))
      .slice(0, RECOMMENDED_COUNT);
  });

  private undoTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.undoTimer));
  }

  protected remove(item: CatalogItem): void {
    const index = this.wishlist.indexOf(item.id);
    this.wishlist.remove(item.id);
    this.removed.set({ item, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.removed.set(null), UNDO_MS);
    if (!this.visible().length) {
      this.filter.set('all');
    }
  }

  protected undo(): void {
    const last = this.removed();
    if (last) {
      this.wishlist.restore(last.item.id, last.index);
      this.removed.set(null);
    }
  }
}
