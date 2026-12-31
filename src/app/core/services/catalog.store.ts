import { httpResource } from '@angular/common/http';
import { Injectable, computed, isDevMode } from '@angular/core';
import { ShopProduct, assemble } from '../catalog/assemble';
import { CatalogItem, Department } from '../catalog/catalog.model';
import { PHOTOS } from '../catalog/photos';

// The one source of pieces for every feature: Musa's shop API. Loaded once;
// pages derive their views from it with computed(). If Musa doesn't answer,
// the layout says so and offers to try again.
@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private readonly products = httpResource<ShopProduct[]>(() => '/api/shop/products');

  readonly failed = computed(() => this.products.error() !== undefined);
  readonly loading = computed(() => this.products.isLoading() && !this.products.hasValue());
  readonly all = computed<readonly CatalogItem[]>(() =>
    this.products.hasValue() ? assemble(this.products.value(), PHOTOS, isDevMode()) : []
  );

  byDepartment(department: Department): CatalogItem[] {
    return this.all().filter((item) => item.department === department);
  }

  find(id: string): CatalogItem | undefined {
    return this.all().find((item) => item.id === id);
  }

  // Prices and units change as people buy: the bag asks again.
  reload(): void {
    this.products.reload();
  }
}
