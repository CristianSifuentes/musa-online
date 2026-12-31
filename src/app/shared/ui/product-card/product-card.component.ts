import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem } from '../../../core/catalog/catalog.model';
import { BagService } from '../../../core/bag/bag.service';
import { PriceTagComponent } from '../price-tag/price-tag.component';
import { WishlistButtonComponent } from '../wishlist-button/wishlist-button.component';

// The one product card (DESIGN.md "Product Cards"): 3:4 image, no border,
// no shadow; artist in label caps, name, technique and price in body text. The heart is
// always available; "Add to bag" is a quiet text action revealed on hover.
@Component({
  selector: 'app-product-card',
  imports: [RouterLink, PriceTagComponent, WishlistButtonComponent],
  template: `
    <article class="group relative">
      <a [routerLink]="['/product', item().id]" class="block">
        <div class="relative aspect-[3/4] overflow-hidden bg-surface">
          <img
            [src]="item().image"
            [alt]="item().title + ', ' + item().artist"
            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            [attr.loading]="eager() ? 'eager' : 'lazy'"
            decoding="async"
          />
          @if (item().kind === 'original') {
            <span class="absolute left-3 top-3 bg-canvas px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em]">{{ uniqueLabel }}</span>
          }
        </div>
        <div class="space-y-1 pt-4">
          <p class="label-caps">{{ item().artist }}</p>
          <h3 class="line-clamp-1 text-sm text-muted">{{ item().title }}</h3>
          <p class="line-clamp-1 text-xs text-muted">{{ item().technique }}</p>
          <app-price-tag [item]="item()" />
        </div>
      </a>

      <app-wishlist-button class="absolute right-3 top-3" [productId]="item().id" [label]="item().title + ', ' + item().artist" />

      @if (!item().soldOut) {
        <button
          type="button"
          class="quick-add link-cta mt-3"
          [attr.aria-label]="addLabel()"
          (click)="bag.add(item().id)"
          i18n="@@product.addToBag"
        >Add to bag</button>
      }
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCardComponent {
  protected readonly bag = inject(BagService);
  protected readonly uniqueLabel = $localize`:@@badge.unique:One of a kind piece`;

  readonly item = input.required<CatalogItem>();
  // Above-the-fold cards load immediately.
  readonly eager = input(false);

  protected readonly addLabel = computed(
    () => $localize`:@@product.addNamed:Add ${this.item().title}:INTERPOLATION: to bag`
  );
}
