import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem } from '../../../core/models/catalog.model';
import { BagService } from '../../../core/services/bag.service';
import { PriceTagComponent } from '../../../shared/components/price-tag.component';

// A saved piece: the photo with a remove button, artist, title and price (or
// "Sold out"), and "Add to bag" right on the card.
@Component({
  selector: 'app-wishlist-card',
  imports: [RouterLink, PriceTagComponent],
  templateUrl: './wishlist-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WishlistCardComponent {
  private readonly bag = inject(BagService);

  readonly item = input.required<CatalogItem>();
  readonly remove = output();

  protected readonly removeLabel = computed(() => $localize`:@@wishlist.removeNamed:Remove ${this.item().title}:title: from wishlist`);
  protected readonly added = signal(false);

  protected addToBag(): void {
    this.bag.add(this.item().id);
    this.added.set(true);
  }
}
