import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CATEGORIES, categoryInfo, categoryLabel, departmentInfo, editInfo, isCategory, isEdit } from '../../../../core/data/taxonomy';
import { Department, ProductCategory, ProductEdit } from '../../../../core/models/catalog.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { artistsIn, EVERYTHING, isListingSort, LISTING_SORTS, ListingSort, queryCatalog } from '../../../../core/utils/listing.query';
import { BreadcrumbComponent, Crumb } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';

const PAGE_SIZE = 8;

const HOME = $localize`:@@breadcrumb.home:Home`;
const ALL = $localize`:@@nav.all:All pieces`;

// The listing: one page for every department, category, artist and search. All state lives in the URL
// (?category=prints&artist=…&sort=price-asc&q=…), so any view can be
// shared, bookmarked and restored with the back button.
@Component({
  selector: 'app-product-listing-page',
  imports: [BreadcrumbComponent, ProductCardComponent],
  templateUrl: './product-listing-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListingPageComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  protected readonly wishlist = inject(WishlistService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // From the route's data (withComponentInputBinding); null on /search.
  readonly department = input<Department | null>(null);

  protected readonly sorts = LISTING_SORTS;
  protected readonly pageSize = PAGE_SIZE;
  protected readonly skeletons = Array.from({ length: PAGE_SIZE }, (_, i) => i);

  private readonly params = toSignal(this.route.queryParamMap, { requireSync: true });

  protected readonly category = computed<ProductCategory | null>(() => {
    const value = this.params().get('category');
    return isCategory(value) ? value : null;
  });
  protected readonly artist = computed(() => this.params().get('artist'));
  protected readonly edit = computed<ProductEdit | null>(() => {
    const value = this.params().get('edit');
    return isEdit(value) ? value : null;
  });
  protected readonly search = computed(() => this.params().get('q') ?? '');
  protected readonly sort = computed<ListingSort>(() => {
    const value = this.params().get('sort');
    return isListingSort(value) ? value : 'featured';
  });

  // Everything in this department (or search), before category and artist.
  private readonly pool = computed(() =>
    queryCatalog(this.catalog.all(), { ...EVERYTHING, department: this.department(), edit: this.edit(), search: this.search() })
  );
  protected readonly results = computed(() =>
    queryCatalog(this.pool(), { ...EVERYTHING, category: this.category(), artist: this.artist(), sort: this.sort() })
  );

  // How many are showing is in the URL too, so coming back from a piece finds
  // the list as it was. Any other change starts again at the first page.
  private readonly limit = computed(() => Math.max(PAGE_SIZE, Number(this.params().get('show')) || 0));
  protected readonly visible = computed(() => this.results().slice(0, this.limit()));

  protected readonly categoryOptions = computed(() => {
    const present = new Set(this.pool().map((item) => item.category));
    return CATEGORIES.filter((category) => present.has(category.id));
  });
  protected readonly artistOptions = computed(() =>
    artistsIn(this.category() ? this.pool().filter((item) => item.category === this.category()) : this.pool())
  );

  protected readonly hasFilters = computed(() => !!this.category() || !!this.artist() || !!this.search() || !!this.edit());

  // The most specific selection names the page.
  protected readonly title = computed(() => {
    const department = this.department();
    const category = this.category();
    const edit = this.edit();
    const artist = this.artist();
    if (this.search()) {
      return $localize`:@@listing.title.results:Results for “${this.search()}:query:”`;
    }
    const subject = [edit ? editInfo(edit).label : null, category ? categoryLabel(category) : null].filter(Boolean).join(' · ');
    return [artist, subject || (artist ? null : department ? departmentInfo(department).label : ALL)].filter(Boolean).join(' · ');
  });

  protected readonly description = computed(() => {
    const edit = this.edit();
    const category = this.category();
    const department = this.department();
    return edit
      ? editInfo(edit).description
      : category
        ? categoryInfo(category).description
        : department
          ? DESCRIPTIONS[department]
          : $localize`:@@listing.description.all:The whole collection: art, numbered editions and pieces for the home.`;
  });

  protected readonly breadcrumb = computed<Crumb[]>(() => {
    const department = this.department();
    const category = this.category();
    if (!department) {
      return [{ label: HOME, link: '/' }, { label: this.search() ? $localize`:@@breadcrumb.search:Search` : ALL }];
    }
    const info = departmentInfo(department);
    return [
      { label: HOME, link: '/' },
      { label: info.label, link: info.path },
      { label: category ? categoryLabel(category) : ALL }
    ];
  });

  protected clearAll(): void {
    this.update({ category: null, artist: null, q: null, edit: null });
  }

  protected update(params: Record<string, string | null>): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { show: null, ...params }, queryParamsHandling: 'merge' });
  }

  // Replaces the entry, and stays where the reader is.
  protected loadMore(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { show: this.limit() + PAGE_SIZE },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual'
    });
  }
}

const DESCRIPTIONS: Record<Department, string> = {
  art: $localize`:@@listing.description.art:Paintings, sculptures and photographs. Some exist only once; others, in very short editions.`,
  editions: $localize`:@@listing.description.editions:Prints and illustration in numbered runs: original graphic work, within reach.`,
  home: $localize`:@@listing.description.home:Ceramics, textiles and mirrors made by hand, to use and to look at.`
};
