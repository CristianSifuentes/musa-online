import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { WishlistService } from '../../../core/services/wishlist.service';

// The one heart in the app. Sits in a card's corner (or wherever the host
// places it) and reads/writes the shared WishlistService.
@Component({
  selector: 'app-wishlist-button',
  templateUrl: './wishlist-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WishlistButtonComponent {
  private readonly wishlist = inject(WishlistService);

  readonly productId = input.required<string>();
  // Accessible name, e.g. "Prada Galleria tote".
  readonly label = input($localize`:@@wishlist.thisItem:this item`);

  protected readonly saved = computed(() => this.wishlist.has(this.productId()));
  protected readonly saveLabel = computed(() => $localize`:@@wishlist.save:Save ${this.label()}:item: to wishlist`);
  protected readonly removeLabel = computed(() => $localize`:@@wishlist.remove:Remove ${this.label()}:item: from wishlist`);

  protected toggle(event: Event): void {
    // The button often sits inside a card link.
    event.preventDefault();
    event.stopPropagation();
    this.wishlist.toggle(this.productId());
  }
}
