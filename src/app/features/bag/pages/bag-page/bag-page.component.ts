import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS } from '../../../../core/data/taxonomy';
import { BagEntry, BagLine, summarizeBag } from '../../../../core/models/bag.model';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { RecentlyViewedService } from '../../../../core/services/recently-viewed.service';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';
import { ProductCarouselComponent } from '../../../../shared/components/product-carousel/product-carousel.component';
import { BagLineComponent } from '../../components/bag-line/bag-line.component';
import { BagSummaryComponent } from '../../components/bag-summary/bag-summary.component';

const UNDO_MS = 6000;
const WISHLIST_PREVIEW = 5;
const RECOMMENDED_COUNT = 12;

// The bag: the pieces with their quantity editable in place and a summary,
// then how buying works, your wishlist, recommendations and recently viewed.
@Component({
  selector: 'app-bag-page',
  imports: [RouterLink, BagLineComponent, BagSummaryComponent, ProductCardComponent, ProductCarouselComponent],
  templateUrl: './bag-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BagPageComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  protected readonly wishlist = inject(WishlistService);
  private readonly recentlyViewed = inject(RecentlyViewedService);

  protected readonly departments = DEPARTMENTS;

  protected readonly benefits = [
    {
      icon: 'returns',
      title: $localize`:@@bag.benefit.demo:Nothing is charged`,
      text: $localize`:@@bag.benefit.demoText:This is a demonstration: you can go all the way to the end.`
    },
    {
      icon: 'access',
      title: $localize`:@@bag.benefit.price:The price you see`,
      text: $localize`:@@bag.benefit.priceText:If it changes while you buy, you are told before anything is ordered.`
    },
    {
      icon: 'delivery',
      title: $localize`:@@bag.benefit.track:Follow it to the door`,
      text: $localize`:@@bag.benefit.trackText:A private link shows how your order is going.`
    }
  ] as const;

  protected readonly removed = signal<{
    readonly line: BagLine;
    readonly index: number;
    readonly message: string;
    // Set when the piece was moved to the wishlist by this action.
    readonly wishlisted: string | null;
  } | null>(null);

  protected readonly summary = computed(() => summarizeBag(this.bag.lines(), (id) => this.catalog.find(id)));
  private readonly inBag = computed(() => new Set(this.bag.lines().map((line) => line.id)));

  protected readonly fromWishlist = computed(() =>
    this.pieces(this.wishlist.items())
      .filter((item) => !this.inBag().has(item.id))
      .slice(0, WISHLIST_PREVIEW)
  );

  // What can be bought, from the departments in the bag.
  protected readonly recommended = computed(() => {
    const departments = new Set(this.summary().available.map((entry) => entry.item.department));
    return this.catalog
      .all()
      .filter((item) => !this.inBag().has(item.id) && !item.soldOut && (!departments.size || departments.has(item.department)))
      .slice(0, RECOMMENDED_COUNT);
  });

  protected readonly recent = computed(() => this.pieces(this.recentlyViewed.ids()));

  private undoTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.catalog.reload(); // units and prices may have changed since the visit began
    inject(DestroyRef).onDestroy(() => clearTimeout(this.undoTimer));
  }

  protected remove(entry: BagEntry): void {
    this.bag.remove(entry.index);
    this.offerUndo(entry, $localize`:@@bag.removed:Removed ${entry.item.title}:title:`);
  }

  protected moveToWishlist(entry: BagEntry): void {
    const added = !this.wishlist.has(entry.item.id);
    if (added) {
      this.wishlist.toggle(entry.item.id);
    }
    this.bag.remove(entry.index);
    this.offerUndo(entry, $localize`:@@bag.moved:Moved ${entry.item.title}:title: to your wishlist`, added ? entry.item.id : null);
  }

  protected undo(): void {
    const last = this.removed();
    if (last) {
      this.bag.restore(last.line, last.index);
      if (last.wishlisted) {
        this.wishlist.remove(last.wishlisted);
      }
      this.removed.set(null);
    }
  }

  private pieces(ids: readonly string[]): CatalogItem[] {
    return ids.flatMap((id) => this.catalog.find(id) ?? []);
  }

  private offerUndo(entry: BagEntry, message: string, wishlisted: string | null = null): void {
    this.removed.set({ line: entry.line, index: entry.index, message, wishlisted });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.removed.set(null), UNDO_MS);
  }
}
