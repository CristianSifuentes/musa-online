import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { PriceTagComponent } from '../../../../shared/components/price-tag/price-tag.component';

// A saved piece: the photo with a remove button, artist, title and price (or
// "Sold out"), and "Add to bag" right on the card.
@Component({
  selector: 'app-wishlist-card',
  imports: [RouterLink, PriceTagComponent],
  templateUrl: './wishlist-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WishlistCardComponent {
  readonly item = input.required<CatalogItem>();
  readonly add = output();
  readonly remove = output();

  protected readonly removeLabel = computed(() => $localize`:@@wishlist.removeNamed:Remove ${this.item().title}:title: from wishlist`);
  protected readonly added = signal(false);

  protected addToBag(): void {
    this.add.emit();
    this.added.set(true);
  }
}
