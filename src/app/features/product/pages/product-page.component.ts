import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CatalogItem, PieceKind, categoryLabel, departmentInfo, kindLabel } from '../../../core/catalog';
import { BagService } from '../../../core/bag/bag.service';
import { RecentlyViewedService } from '../../../core/services/recently-viewed.service';
import { CatalogStore } from '../../../core/services/catalog.store';
import { WishlistService } from '../../../core/services/wishlist.service';
import { pieceCount } from '../../../shared/i18n/plurals';
import { PriceTagComponent } from '../../../shared/ui/price-tag/price-tag.component';
import { BreadcrumbComponent, Crumb } from '../../../shared/ui/breadcrumb/breadcrumb.component';
import { ProductCardComponent } from '../../../shared/ui/product-card/product-card.component';
import { SectionHeaderComponent } from '../../../shared/ui/section-header/section-header.component';

const RELATED_COUNT = 4;

// A piece's page, the same for every department. It answers what a buyer asks
// before trusting a work: who made it, how, what exactly it is and how many are left.
@Component({
  selector: 'app-product-page',
  imports: [RouterLink, PriceTagComponent, BreadcrumbComponent, ProductCardComponent, SectionHeaderComponent],
  template: `
    <div class="page-container">
      @if (product(); as item) {
        <app-breadcrumb [items]="breadcrumb()" />

        <section class="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div class="flex flex-col gap-3 lg:col-span-7 lg:flex-row-reverse">
            <div class="aspect-[3/4] flex-1 overflow-hidden bg-surface">
              <img class="h-full w-full object-cover" [src]="item.image" [alt]="item.title + ', ' + item.artist" loading="eager" />
            </div>
          </div>

          <div class="space-y-8 lg:col-span-5 lg:sticky lg:top-40 lg:self-start">
            <header>
              <p class="label-caps mb-3 text-muted">{{ kind() }}</p>
              <h1 class="text-headline">{{ item.title }}</h1>
              <a class="link-cta mt-3 inline-block" [routerLink]="departmentPath() + '/items'" [queryParams]="{ artist: item.artist }">{{ item.artist }}</a>
              <app-price-tag class="mt-6 block" [item]="item" size="lg" />
            </header>

            <dl class="divide-y divide-line border-y border-line text-sm">
              <div class="grid grid-cols-[8rem_1fr] gap-4 py-3"><dt class="text-muted" i18n="@@product.technique">Technique</dt><dd>{{ item.technique }}</dd></div>
              <div class="grid grid-cols-[8rem_1fr] gap-4 py-3"><dt class="text-muted" i18n="@@product.size">Size</dt><dd>{{ item.size }}</dd></div>
              <div class="grid grid-cols-[8rem_1fr] gap-4 py-3"><dt class="text-muted" i18n="@@product.availability">Availability</dt><dd>{{ availability() }}</dd></div>
            </dl>

            <div class="space-y-3">
              @if (item.soldOut) {
                <button type="button" class="btn btn-primary w-full" disabled i18n="@@product.soldOut">Sold out</button>
                <p class="text-xs leading-relaxed text-muted" i18n="@@product.soldOutText">This piece is sold out. Save it to your wishlist to keep it close.</p>
              } @else {
                <button type="button" class="btn btn-primary w-full" (click)="addToBag()">
                  @if (added()) {<ng-container i18n="@@product.added">Added to bag</ng-container>} @else {<ng-container i18n="@@product.addToBag">Add to bag</ng-container>}
                </button>
                @if (added()) {
                  <a routerLink="/bag" class="btn btn-secondary w-full motion-safe:animate-fade-in" i18n="@@product.viewBag">View bag ({{ bagCount() }})</a>
                }
              }
              <button type="button" class="btn btn-secondary w-full" [attr.aria-pressed]="saved()" (click)="wishlist.toggle(item.id)">
                <svg class="h-4 w-4" viewBox="0 0 24 24" [attr.fill]="saved() ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                @if (saved()) {<ng-container i18n="@@product.saved">Saved to wishlist</ng-container>} @else {<ng-container i18n="@@product.addToWishlist">Add to wishlist</ng-container>}
              </button>
              <p class="pt-2 text-center text-xs text-muted" i18n="@@product.demo">Demonstration store: nothing is charged or shipped</p>
            </div>

            <div class="border-t border-line">
              @for (section of details(); track section.title; let first = $first) {
                <details class="group border-b border-line py-5" [open]="first">
                  <summary class="label-caps flex cursor-pointer list-none items-center justify-between">
                    {{ section.title }}
                    <svg class="h-4 w-4 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </summary>
                  <div class="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                    @for (line of section.lines; track line) {
                      <p>{{ line }}</p>
                    }
                  </div>
                </details>
              }
            </div>
          </div>
        </section>

        @if (related().length) {
          <section class="section-y" aria-labelledby="related-heading">
            <app-section-header
              eyebrow="Goes well with"
              i18n-eyebrow="@@product.goesWith"
              title="You may also like"
              i18n-title="@@product.mayAlsoLike"
              [actionLabel]="moreByLabel()"
              [actionLink]="departmentPath() + '/items'"
              [actionQuery]="{ artist: item.artist }"
            />
            <div class="product-grid">
              @for (suggestion of related(); track suggestion.id) {
                <app-product-card [item]="suggestion" />
              }
            </div>
          </section>
        }
      } @else if (catalog.loading()) {
        <div class="grid gap-10 py-16 lg:grid-cols-12" aria-hidden="true">
          <div class="aspect-[3/4] animate-pulse bg-surface lg:col-span-7"></div>
          <div class="space-y-4 lg:col-span-5"><div class="h-6 w-1/2 bg-surface"></div><div class="h-4 w-3/4 bg-surface"></div></div>
        </div>
      } @else {
        <div class="py-32 text-center">
          <p class="label-caps text-muted" i18n="@@notFound.eyebrow">Error 404</p>
          <h1 class="text-headline mt-4" i18n="@@product.gone.title">This piece is not in the store</h1>
          <p class="mt-3 text-sm text-muted" i18n="@@product.gone.text">It may have been withdrawn, or the link is not right.</p>
          <a routerLink="/search" class="btn btn-primary mt-8" i18n="@@notFound.shopAll">See all pieces</a>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductPageComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly wishlist = inject(WishlistService);
  private readonly bag = inject(BagService);
  private readonly recentlyViewed = inject(RecentlyViewedService);
  private readonly pageTitle = inject(Title);

  // The :id route param (withComponentInputBinding), so moving from one
  // piece to a recommended one updates the page.
  readonly id = input.required<string>();

  protected readonly product = computed(() => this.catalog.find(this.id()) ?? null);
  protected readonly moreByLabel = computed(() => $localize`:@@product.moreBy:More by ${this.product()?.artist ?? ''}:artist:`);
  protected readonly kind = computed(() => {
    const item = this.product();
    return item ? kindLabel(item) : '';
  });
  protected readonly availability = computed(() => {
    const item = this.product();
    return !item || item.soldOut ? $localize`:@@product.soldOut:Sold out` : $localize`:@@product.available:${pieceCount(item.stock)}:pieces: available`;
  });

  // Reset whenever the piece changes.
  protected readonly added = linkedSignal({ source: this.id, computation: () => false });

  protected readonly saved = computed(() => this.wishlist.has(this.id()));
  protected readonly bagCount = this.bag.count;
  protected readonly departmentPath = computed(() => {
    const item = this.product();
    return item ? departmentInfo(item.department).path : '/';
  });

  protected readonly breadcrumb = computed<Crumb[]>(() => {
    const item = this.product();
    if (!item) {
      return [];
    }
    const department = departmentInfo(item.department);
    return [
      { label: $localize`:@@breadcrumb.home:Home`, link: '/' },
      { label: department.label, link: department.path },
      { label: categoryLabel(item.category), link: `${department.path}/items`, queryParams: { category: item.category } },
      { label: item.title }
    ];
  });

  // Same department; same category first, then the rest, and what can still
  // be bought before what can't.
  protected readonly related = computed(() => {
    const item = this.product();
    if (!item) {
      return [];
    }
    const distance = (other: CatalogItem) => Number(other.soldOut) * 2 + Number(other.category !== item.category);
    return this.catalog
      .byDepartment(item.department)
      .filter((other) => other.id !== item.id)
      .sort((a, b) => distance(a) - distance(b) || a.rank - b.rank)
      .slice(0, RELATED_COUNT);
  });

  protected readonly details = computed(() => {
    const item = this.product();
    if (!item) {
      return [];
    }
    return [
      { title: $localize`:@@product.whatYouGet:What you get`, lines: [WHAT_YOU_GET[item.kind], $localize`:@@product.itemId:Reference: ${item.id}:id:`] },
      {
        title: $localize`:@@product.about:About this piece`,
        lines: [
          $localize`:@@product.about.invented:The piece and its artist are invented for this demonstration, and the photo was made with artificial intelligence.`
        ]
      },
      {
        title: $localize`:@@product.howToBuy:How buying works`,
        lines: [
          $localize`:@@product.howToBuy.reserve:When you confirm, Musa sets your piece aside before creating the order. If someone else got there first, you are told and nothing is ordered.`,
          $localize`:@@product.howToBuy.track:You get a private link to follow the order.`
        ]
      }
    ];
  });

  constructor() {
    // Every piece you open joins "Recently viewed" (shown in the bag), and
    // names the tab. untracked: adding reads the list.
    effect(() => {
      const id = this.id();
      const item = this.product();
      if (item) {
        untracked(() => this.recentlyViewed.add(id));
        this.pageTitle.setTitle(`${item.title}, ${item.artist} | Musa`);
      }
    });
  }

  protected addToBag(): void {
    const item = this.product();
    if (item) {
      this.bag.add(item.id);
      this.added.set(true);
    }
  }
}

const WHAT_YOU_GET: Record<PieceKind, string> = {
  original: $localize`:@@product.kind.original:The original work. There is only one, and it is this one.`,
  edition: $localize`:@@product.kind.edition:One piece of a limited edition. No more will be made than the edition says.`,
  print: $localize`:@@product.kind.print:A print of the illustration. It is not numbered, and more may be made.`,
  handmade: $localize`:@@product.kind.handmade:A piece made by hand. Yours will have small differences from the photo.`
};
