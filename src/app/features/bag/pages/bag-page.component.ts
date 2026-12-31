import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BagEntry, BagLine, summarizeBag } from '../../../core/bag/bag.model';
import { BagService } from '../../../core/bag/bag.service';
import { CatalogItem, DEPARTMENTS } from '../../../core/catalog';
import { CatalogStore } from '../../../core/services/catalog.store';
import { RecentlyViewedService } from '../../../core/services/recently-viewed.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { ProductCardComponent } from '../../../shared/ui/product-card/product-card.component';
import { ProductCarouselComponent } from '../../../shared/ui/product-carousel/product-carousel.component';
import { BagLineComponent } from '../components/bag-line.component';
import { BagSummaryComponent } from '../components/bag-summary.component';

const UNDO_MS = 6000;
const WISHLIST_PREVIEW = 5;
const RECOMMENDED_COUNT = 12;

// The bag: the pieces with their quantity editable in place and a summary,
// then how buying works, your wishlist, recommendations and recently viewed.
@Component({
  selector: 'app-bag-page',
  imports: [RouterLink, BagLineComponent, BagSummaryComponent, ProductCardComponent, ProductCarouselComponent],
  template: `
    <div class="page-container">
        <header class="flex flex-wrap items-end justify-between gap-4 pb-6 pt-10">
          <div>
            <h1 class="text-headline" i18n="@@nav.bag">Shopping bag</h1>
            <p class="mt-2 text-sm text-muted" aria-live="polite" i18n="@@bag.count">{summary().count, plural, one {{{ summary().count }} item} few {{{ summary().count }} items} many {{{ summary().count }} items} other {{{ summary().count }} items}}</p>
          </div>
          <a routerLink="/" class="link-cta" i18n="@@common.continueShopping">Continue shopping</a>
        </header>

        @if (removed(); as last) {
          <div class="mb-6 flex items-center justify-between gap-4 bg-ink px-5 py-4 text-sm text-canvas motion-safe:animate-fade-in" role="status">
            <span>{{ last.message }}</span>
            <button type="button" class="label-caps underline underline-offset-4" (click)="undo()" i18n="@@common.undo">Undo</button>
          </div>
        }

        @if (catalog.loading()) {
          <div class="h-64 animate-pulse bg-surface" aria-hidden="true"></div>
        } @else if (summary().available.length || summary().unavailable.length) {
          <div class="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div class="lg:col-span-8">
              <ul class="divide-y divide-line border-y border-line">
                @for (entry of summary().available; track entry.line.id) {
                  <li class="motion-safe:animate-fade-in">
                    <app-bag-line
                      [entry]="entry"
                      (quantity)="bag.setQuantity(entry.index, $event)"
                      (moveToWishlist)="moveToWishlist(entry)"
                      (remove)="remove(entry)"
                    />
                  </li>
                }
              </ul>

              @if (summary().unavailable.length) {
                <details class="group mt-10 border-y border-line" open>
                  <summary class="label-caps flex cursor-pointer list-none items-center justify-between py-5">
                    <ng-container i18n="@@bag.unavailable">Unavailable items ({{ summary().unavailable.length }})</ng-container>
                    <svg class="h-4 w-4 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </summary>
                  <ul class="divide-y divide-line border-t border-line">
                    @for (entry of summary().unavailable; track entry.line.id) {
                      <li>
                        <app-bag-line [entry]="entry" (moveToWishlist)="moveToWishlist(entry)" (remove)="remove(entry)" />
                      </li>
                    }
                  </ul>
                </details>
              }

            </div>

            <div class="lg:col-span-4">
              <div class="lg:sticky lg:top-40">
                <app-bag-summary [summary]="summary()" />
              </div>
            </div>
          </div>
        } @else {
          <section class="flex flex-col items-center border-y border-line py-20 text-center" aria-labelledby="empty-heading">
            <svg class="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            <h2 id="empty-heading" class="text-headline mt-8" i18n="@@bag.empty.title">Your shopping bag is empty</h2>
            <p class="mt-3 max-w-sm text-sm leading-relaxed text-muted" i18n="@@bag.empty.text">The pieces you add will appear here.</p>
            <div class="mt-10 flex flex-wrap justify-center gap-3">
              @for (department of departments; track department.id) {
                <a class="btn btn-secondary" [routerLink]="department.path + '/items'">{{ department.label }}</a>
              }
            </div>
          </section>
        }

      <section class="section-y grid gap-10 border-b border-line lg:grid-cols-2 lg:items-center" aria-labelledby="returns-heading">
        <div>
          <p class="label-caps text-muted" i18n="@@bag.how">How it works</p>
          <h2 id="returns-heading" class="text-display mt-4" i18n="@@bag.how.title">What you confirm is yours</h2>
          <p class="mt-6 max-w-md text-sm leading-relaxed text-muted" i18n="@@bag.how.text">
            Pieces are not set aside while they are in the bag. When you confirm, Musa checks that they are still there and reserves them all, or none.
          </p>
        </div>
        <ul class="grid gap-px bg-line sm:grid-cols-3 lg:grid-cols-1">
          @for (benefit of benefits; track benefit.title) {
            <li class="flex items-start gap-4 bg-canvas p-6">
              <svg class="mt-0.5 h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                @switch (benefit.icon) {
                  @case ('returns') { <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /> }
                  @case ('access') { <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8-4.3-4.1 5.9-.9z" /> }
                  @case ('delivery') { <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /> }
                }
              </svg>
              <span>
                <span class="label-caps block">{{ benefit.title }}</span>
                <span class="mt-1 block text-sm text-muted">{{ benefit.text }}</span>
              </span>
            </li>
          }
        </ul>
      </section>

      @if (fromWishlist().length) {
        <section class="section-y border-b border-line" aria-labelledby="wishlist-heading">
          <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p class="label-caps text-muted" i18n="@@bag.fromWishlist">From your wishlist</p>
              <h2 id="wishlist-heading" class="text-headline mt-2" i18n="@@bag.moreWaiting">There's more waiting for you</h2>
            </div>
            <a routerLink="/wishlist" class="link-cta" i18n="@@common.goToWishlist">Go to wishlist</a>
          </div>
          <div class="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
            @for (item of fromWishlist(); track item.id) {
              <app-product-card [item]="item" />
            }
          </div>
        </section>
      }

      @if (recommended().length) {
        <div class="section-y">
          <app-product-carousel eyebrow="Recommendations" i18n-eyebrow="@@section.recommendations" title="You may also like" i18n-title="@@product.mayAlsoLike" [items]="recommended()" actionLink="/search" />
        </div>
      }

      @if (recent().length) {
        <div class="pb-16 md:pb-24">
          <app-product-carousel eyebrow="Recently viewed" i18n-eyebrow="@@section.recentlyViewed" title="Pick up where you left off" i18n-title="@@section.pickUp" [items]="recent()" />
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BagPageComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  private readonly wishlist = inject(WishlistService);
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
