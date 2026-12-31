import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { categoryLabel, departmentInfo } from '../../../../core/data/taxonomy';
import { CatalogItem, kindLabel, PieceKind } from '../../../../core/models/catalog.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { RecentlyViewedService } from '../../../../core/services/recently-viewed.service';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { BreadcrumbComponent, Crumb } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { PriceTagComponent } from '../../../../shared/components/price-tag/price-tag.component';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';
import { SectionHeaderComponent } from '../../../../shared/components/section-header/section-header.component';
import { pieceCount } from '../../../../shared/utils/plurals';

const RELATED_COUNT = 4;

// A piece's page, the same for every department. It answers what a buyer asks
// before trusting a work: who made it, how, what exactly it is and how many are left.
@Component({
  selector: 'app-product-page',
  imports: [RouterLink, PriceTagComponent, BreadcrumbComponent, ProductCardComponent, SectionHeaderComponent],
  templateUrl: './product-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductPageComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly wishlist = inject(WishlistService);
  protected readonly bag = inject(BagService);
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
