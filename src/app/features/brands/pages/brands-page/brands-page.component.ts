import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { departmentInfo } from '../../../../core/data/taxonomy';
import { Department } from '../../../../core/models/catalog.model';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { featureDesigner } from '../../../../core/utils/designers';
import { BrandTile, BrandTilesComponent } from '../../../../shared/components/brand-tiles/brand-tiles.component';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];

interface BrandEntry {
  readonly name: string;
  readonly count: number;
}

// Vestra's "Brands", with artists: the ones with most pieces as tiles, then
// everyone in the department from A to Z, each leading to their listing.
@Component({
  selector: 'app-brands-page',
  imports: [RouterLink, BreadcrumbComponent, BrandTilesComponent],
  templateUrl: './brands-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BrandsPageComponent {
  private readonly catalog = inject(CatalogStore);

  // From the route's data (withComponentInputBinding).
  readonly department = input.required<Department>();

  protected readonly letters = LETTERS;
  protected readonly info = computed(() => departmentInfo(this.department()));
  protected readonly title = computed(() => `${this.brandsLabel} · ${this.info().label}`);
  protected readonly homeLabel = $localize`:@@breadcrumb.home:Home`;
  protected readonly brandsLabel = $localize`:@@nav.artists:Artists`;
  private readonly items = computed(() => this.catalog.byDepartment(this.department()));

  protected readonly brands = computed<BrandEntry[]>(() => {
    const counts = new Map<string, number>();
    for (const item of this.items()) {
      counts.set(item.artist, (counts.get(item.artist) ?? 0) + 1);
    }
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  });

  // Those with the most pieces, pictured by their signature piece.
  protected readonly trending = computed<BrandTile[]>(() =>
    [...this.brands()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 3)
      .flatMap((brand) => {
        const feature = featureDesigner(this.items(), brand.name);
        return feature
          ? [{ name: brand.name, image: feature.image, link: `${this.info().path}/items`, queryParams: { artist: brand.name } }]
          : [];
      })
  );

  protected readonly groups = computed(() => {
    const groups = new Map<string, BrandEntry[]>();
    for (const brand of this.brands()) {
      const initial = brand.name.normalize('NFD').charAt(0).toUpperCase();
      const letter = /[A-Z]/.test(initial) ? initial : '#';
      groups.set(letter, [...(groups.get(letter) ?? []), brand]);
    }
    return groups;
  });

  protected readonly groupList = computed(() =>
    LETTERS.filter((letter) => this.groups().has(letter)).map((letter) => ({ letter, brands: this.groups().get(letter) ?? [] }))
  );
}
