import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { CATEGORIES, departmentInfo, EDITS, isCategory, isEdit } from '../../../../core/data/taxonomy';
import { CatalogItem, Department } from '../../../../core/models/catalog.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { MISSING_PHOTO } from '../../../../core/utils/assemble';
import { featureDesigner } from '../../../../core/utils/designers';
import { artistsIn, EVERYTHING, isListingSort, queryCatalog } from '../../../../core/utils/listing.query';
import { BrandTile, BrandTilesComponent } from '../../../../shared/components/brand-tiles/brand-tiles.component';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { ProductCarouselComponent } from '../../../../shared/components/product-carousel/product-carousel.component';
import { formatMoney } from '../../../../shared/utils/money';
import { pieceCount } from '../../../../shared/utils/plurals';
import { EditTile, EditTilesComponent } from '../../components/edit-tiles/edit-tiles.component';
import { EditorialStoryComponent } from '../../components/editorial-story/editorial-story.component';
import { DirectoryColumn, LinkDirectoryComponent } from '../../components/link-directory/link-directory.component';
import { PageHeroComponent } from '../../components/page-hero/page-hero.component';
import { DEPARTMENT_CONTENT } from '../../data/department-content';

const CATEGORY_COLUMNS: Record<number, string> = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3' };

// A department's hub, in Vestra's order: campaign → its pieces → ways in →
// an editorial story → categories → artists → more to explore.
// One template for all three; words come from DEPARTMENT_CONTENT, and pieces,
// counts and photos from the catalog.
@Component({
  selector: 'app-department-page',
  imports: [
    RouterLink,
    BreadcrumbComponent,
    PageHeroComponent,
    ProductCarouselComponent,
    EditTilesComponent,
    EditorialStoryComponent,
    BrandTilesComponent,
    LinkDirectoryComponent
  ],
  templateUrl: './department-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DepartmentPageComponent {
  private readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  protected readonly wishlist = inject(WishlistService);

  // From the route's data (withComponentInputBinding).
  readonly department = input.required<Department>();

  protected readonly info = computed(() => departmentInfo(this.department()));
  protected readonly content = computed(() => DEPARTMENT_CONTENT[this.department()]);
  protected readonly listingPath = computed(() => `${this.info().path}/items`);
  protected readonly moreToExploreLabel = computed(() => $localize`:@@dept.moreToExploreIn:More to explore in ${this.info().label}:department:`);
  // Counts inside @for use the plural helper: an ICU can't go there.
  protected readonly pieceCount = pieceCount;
  protected readonly homeLabel = $localize`:@@breadcrumb.home:Home`;
  protected readonly exploreMoreLabel = $localize`:@@common.exploreMore:Explore more`;
  protected readonly allLabel = $localize`:@@nav.all:All pieces`;

  protected readonly items = computed(() => this.catalog.byDepartment(this.department()));
  protected readonly editorialItems = computed(() => this.matching(this.content().editorial.queryParams));

  protected readonly stats = computed(() => {
    const items = this.items();
    if (!items.length) {
      return [];
    }
    return [
      { value: String(artistsIn(items).length), label: $localize`:@@nav.artists:Artists` },
      { value: formatMoney(Math.min(...items.map((item) => item.price))), label: $localize`:@@dept.stat.pricesFrom:Prices from` },
      { value: String(items.length), label: $localize`:@@dept.stat.pieces:Pieces` }
    ];
  });

  // Each tile is pictured by the first piece its filters lead to, never
  // repeating a photo already used by an earlier one.
  protected readonly trends = computed<EditTile[]>(() => {
    const used = new Set<string>();
    return this.content().trends.flatMap((trend) => {
      const matches = this.matching(trend.queryParams);
      const pick = matches.find((item) => !used.has(item.id)) ?? matches[0];
      if (!pick) {
        return [];
      }
      used.add(pick.id);
      return [{ label: trend.label, image: pick.image, link: this.listingPath(), queryParams: trend.queryParams }];
    });
  });

  // One tile per category with pieces, pictured by its last one: the first
  // is already above.
  protected readonly categoryTiles = computed(() =>
    CATEGORIES.flatMap((category) => {
      const pieces = this.items().filter((item) => item.category === category.id);
      return pieces.length ? [{ ...category, count: pieces.length, image: pieces[pieces.length - 1].image }] : [];
    })
  );
  protected readonly categoryColumns = computed(() => CATEGORY_COLUMNS[this.categoryTiles().length] ?? 'md:grid-cols-3');

  protected readonly artists = computed<BrandTile[]>(() =>
    this.content().artists.flatMap((name) => {
      const feature = featureDesigner(this.items(), name);
      return feature ? [{ name, image: feature.image, link: this.listingPath(), queryParams: { artist: name } }] : [];
    })
  );

  // The closing lists: every link has pieces behind it.
  protected readonly directory = computed<DirectoryColumn[]>(() => {
    const link = this.listingPath();
    return [
      {
        title: $localize`:@@directory.categories:Categories`,
        links: this.categoryTiles().map((category) => ({ label: category.label, link, queryParams: { category: category.id } }))
      },
      {
        title: $localize`:@@nav.artists:Artists`,
        links: artistsIn(this.items()).map((artist) => ({ label: artist, link, queryParams: { artist } }))
      },
      {
        title: $localize`:@@directory.ideas:Ideas`,
        links: [
          ...EDITS.filter((edit) => this.items().some((item) => item.edits.includes(edit.id))).map((edit) => ({
            label: edit.label,
            link,
            queryParams: { edit: edit.id }
          })),
          { label: $localize`:@@sort.priceAsc:Price: low to high`, link, queryParams: { sort: 'price-asc' } }
        ]
      }
    ];
  });

  protected photo(piece: string): string {
    return this.catalog.find(piece)?.image ?? this.items()[0]?.image ?? MISSING_PHOTO;
  }

  // The pieces a listing link leads to.
  private matching(params: Params): CatalogItem[] {
    return queryCatalog(this.items(), {
      ...EVERYTHING,
      category: isCategory(params['category']) ? params['category'] : null,
      artist: typeof params['artist'] === 'string' ? params['artist'] : null,
      edit: isEdit(params['edit']) ? params['edit'] : null,
      sort: isListingSort(params['sort']) ? params['sort'] : 'featured'
    });
  }
}
