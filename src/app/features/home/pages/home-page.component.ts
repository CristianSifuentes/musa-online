import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS, Department, MISSING_PHOTO, ProductCategory, categoryLabel, featureDesigner } from '../../../core/catalog';
import { CatalogStore } from '../../../core/services/catalog.store';
import { artistsIn } from '../../listing/listing.query';
import { pieceCount } from '../../../shared/i18n/plurals';
import { BrandStripComponent } from '../../../shared/ui/brand-strip/brand-strip.component';
import { DesignerCardComponent } from '../../../shared/ui/designer-card/designer-card.component';
import { ProductCardComponent } from '../../../shared/ui/product-card/product-card.component';
import { SectionHeaderComponent } from '../../../shared/ui/section-header/section-header.component';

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
  template: `
    <div class="page-container">
      <section class="pt-12" aria-labelledby="departments-heading">
        <p class="label-caps mb-3 text-center text-muted">{{ size() }}</p>
        <h1 id="departments-heading" class="text-headline mb-10 text-center" i18n="@@home.chooseWorld">Choose your world</h1>
        <div class="grid grid-cols-3 gap-2 md:gap-4">
          @for (department of departments; track department.id) {
            <a [routerLink]="department.path" class="group relative block aspect-[3/4] overflow-hidden bg-surface">
              <img [src]="photo(pieces[department.id])" [alt]="department.label" class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="eager" />
              <div class="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/5"></div>
              <span class="btn btn-light absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2.5 md:bottom-8 md:px-10 md:py-4">{{ department.label }}</span>
            </a>
          }
        </div>
      </section>

      <section class="section-y grid items-center gap-10 lg:grid-cols-2 lg:gap-16" aria-labelledby="editorial-heading">
        <div class="space-y-6">
          <p class="label-caps text-muted" i18n="@@home.muse">Musa</p>
          <h2 id="editorial-heading" class="text-display" i18n="@@home.editorial.title">Art to live with</h2>
          <p class="max-w-md leading-relaxed text-muted" i18n="@@home.editorial.text">
            Originals, numbered editions and pieces made by hand. Every page tells you what you are looking at: who made it, how, and how many there are.
          </p>
          <div class="flex flex-wrap gap-3 pt-2">
            <a routerLink="/art/items" [queryParams]="{ edit: 'unique' }" class="btn btn-primary" i18n="@@home.shopUnique">See the originals</a>
            <a routerLink="/search" [queryParams]="{ edit: 'gifts' }" class="btn btn-secondary" i18n="@@edit.gifts">Gifts up to USD 150</a>
          </div>
        </div>
        <div class="aspect-square overflow-hidden bg-surface">
          <img [src]="photo(editorialPiece)" alt="" class="h-full w-full object-cover" loading="lazy" />
        </div>
      </section>

      <app-brand-strip [brands]="artistNames()" />

      <section class="section-y" aria-labelledby="designers-heading">
        <app-section-header eyebrow="Curated for you" i18n-eyebrow="@@home.curatedForYou" title="The artists" i18n-title="@@home.artists" actionLabel="View all" i18n-actionLabel="@@common.viewAll" actionLink="/search" />
        <div class="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          @for (designer of designers(); track designer.name) {
            <app-designer-card
              [name]="designer.name"
              [eyebrow]="designer.eyebrow"
              [image]="designer.image"
              [from]="designer.from"
              link="/search"
              [queryParams]="{ artist: designer.name }"
            />
          }
        </div>
      </section>

      <section aria-labelledby="new-in-heading">
        <app-section-header
          eyebrow="The collection"
          i18n-eyebrow="@@section.collection"
          title="A place to start"
          i18n-title="@@home.selection"
          description="One piece from each corner of the collection."
          i18n-description="@@home.selectionText"
          actionLabel="View all"
          i18n-actionLabel="@@common.viewAll"
          actionLink="/search"
        />
        <div class="product-grid">
          @for (item of selection(); track item.id) {
            <app-product-card [item]="item" />
          } @empty {
            @for (n of skeletons; track n) {
              <div aria-hidden="true"><div class="aspect-[3/4] animate-pulse bg-surface"></div></div>
            }
          }
        </div>
      </section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent {
  private readonly catalog = inject(CatalogStore);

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
