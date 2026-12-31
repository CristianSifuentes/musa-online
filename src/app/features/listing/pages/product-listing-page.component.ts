import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CATEGORIES, Department, ProductCategory, ProductEdit, categoryInfo, categoryLabel, departmentInfo, editInfo, isCategory, isEdit } from '../../../core/catalog';
import { CatalogStore } from '../../../core/services/catalog.store';
import { BreadcrumbComponent, Crumb } from '../../../shared/ui/breadcrumb/breadcrumb.component';
import { ProductCardComponent } from '../../../shared/ui/product-card/product-card.component';
import { EVERYTHING, LISTING_SORTS, ListingSort, artistsIn, isListingSort, queryCatalog } from '../listing.query';

const PAGE_SIZE = 8;

const HOME = $localize`:@@breadcrumb.home:Home`;
const ALL = $localize`:@@nav.all:All pieces`;

// The listing: one page for every department, category, artist and search. All state lives in the URL
// (?category=prints&artist=…&sort=price-asc&q=…), so any view can be
// shared, bookmarked and restored with the back button.
@Component({
  selector: 'app-product-listing-page',
  imports: [BreadcrumbComponent, ProductCardComponent],
  template: `
    <div class="page-container">
      <app-breadcrumb [items]="breadcrumb()" />

      <header class="max-w-2xl pb-10">
        <h1 class="text-headline">{{ title() }}</h1>
        <p class="mt-4 text-sm leading-relaxed text-muted">{{ description() }}</p>
      </header>

      <section class="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-y border-line py-4" aria-label="Filters" i18n-aria-label="@@listing.filters">
        <div class="flex flex-wrap items-center gap-x-8 gap-y-3">
          <label class="flex items-center gap-2">
            <span class="label-caps text-muted" i18n="@@listing.category">Category</span>
            <select class="select-line" [value]="category() ?? ''" (change)="update({ category: $any($event.target).value || null })">
              <option value="" i18n="@@listing.all">All</option>
              @for (option of categoryOptions(); track option.id) {
                <option [value]="option.id">{{ option.label }}</option>
              }
            </select>
          </label>
          <label class="flex items-center gap-2">
            <span class="label-caps text-muted" i18n="@@listing.artist">Artist</span>
            <select class="select-line" [value]="artist() ?? ''" (change)="update({ artist: $any($event.target).value || null })">
              <option value="" i18n="@@listing.all">All</option>
              @for (name of artistOptions(); track name) {
                <option [value]="name">{{ name }}</option>
              }
            </select>
          </label>
          @if (hasFilters()) {
            <button type="button" class="link-cta" (click)="clearAll()" i18n="@@listing.clearAll">Clear all</button>
          }
        </div>
        <label class="flex items-center gap-2">
          <span class="label-caps text-muted" i18n="@@listing.sortBy">Sort by</span>
          <select class="select-line" [value]="sort()" (change)="update({ sort: $any($event.target).value })">
            @for (option of sorts; track option.id) {
              <option [value]="option.id">{{ option.label }}</option>
            }
          </select>
        </label>
      </section>

      <p class="py-6 text-xs text-muted" aria-live="polite" i18n="@@listing.count">{results().length, plural, one {{{ results().length }} item} few {{{ results().length }} items} many {{{ results().length }} items} other {{{ results().length }} items}}</p>

      @if (catalog.loading()) {
        <div class="product-grid" aria-hidden="true">
          @for (n of skeletons; track n) {
            <div><div class="aspect-[3/4] animate-pulse bg-surface"></div><div class="mt-4 h-3 w-1/2 bg-surface"></div><div class="mt-2 h-3 w-3/4 bg-surface"></div></div>
          }
        </div>
      } @else if (results().length) {
        <div class="product-grid">
          @for (item of visible(); track item.id; let i = $index) {
            <app-product-card [item]="item" [eager]="i < 4" />
          }
        </div>

        @if (results().length > pageSize) {
          <div class="mx-auto mt-16 flex max-w-xs flex-col items-center gap-4 text-center">
            <p class="text-xs text-muted" i18n="@@listing.viewing">Viewing {{ visible().length }} of {{ results().length }} items</p>
            <div class="h-px w-full bg-line" aria-hidden="true">
              <div class="h-px bg-ink transition-[width] duration-500" [style.width.%]="(visible().length / results().length) * 100"></div>
            </div>
            @if (visible().length < results().length) {
              <button type="button" class="btn btn-primary mt-2" (click)="loadMore()" i18n="@@listing.loadMore">Load more</button>
            }
          </div>
        }
      } @else {
        <div class="py-24 text-center">
          <p class="text-headline" i18n="@@listing.empty.title">No pieces match your selection</p>
          <p class="mt-3 text-sm text-muted" i18n="@@listing.empty.text">Try another category or artist, or clear your filters.</p>
          <button type="button" class="btn btn-secondary mt-8" (click)="clearAll()" i18n="@@listing.empty.clear">Clear all filters</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListingPageComponent {
  protected readonly catalog = inject(CatalogStore);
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
    this.router.navigate([], { relativeTo: this.route, queryParams: { show: null, ...params }, queryParamsHandling: 'merge' });
  }

  // Replaces the entry, and stays where the reader is.
  protected loadMore(): void {
    this.router.navigate([], {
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
