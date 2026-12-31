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
  templateUrl: './product-card.component.html',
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
