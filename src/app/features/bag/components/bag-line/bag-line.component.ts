import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BagEntry, clampQuantity, MAX_QUANTITY } from '../../../../core/models/bag.model';
import { PriceTagComponent } from '../../../../shared/components/price-tag/price-tag.component';
import { PricePipe } from '../../../../shared/pipes/price.pipe';

// One piece in the bag: photo, artist, title, technique and price, with the
// quantity in place, "Move to wishlist" and a remove button. Sold-out pieces
// are shown dimmed, without the quantity.
@Component({
  selector: 'app-bag-line',
  imports: [RouterLink, PriceTagComponent, PricePipe],
  templateUrl: './bag-line.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BagLineComponent {
  readonly entry = input.required<BagEntry>();

  readonly quantity = output<number>();
  readonly moveToWishlist = output();
  readonly remove = output();

  // Never more than Musa has left.
  protected readonly quantities = computed(() =>
    Array.from({ length: clampQuantity(MAX_QUANTITY, this.entry().item.stock) }, (_, i) => i + 1)
  );
  protected readonly unavailable = computed(() => this.entry().item.soldOut);
  protected readonly removeLabel = computed(() => $localize`:@@bag.removeNamed:Remove ${this.entry().item.title}:title: from bag`);
}
