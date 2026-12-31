import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

// The one heart in the app. Sits in a card's corner (or wherever the host
// places it), shows whether the piece is saved and says when it's pressed.
@Component({
  selector: 'app-wishlist-button',
  templateUrl: './wishlist-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WishlistButtonComponent {
  readonly saved = input.required<boolean>();
  readonly pressed = output();
  // Accessible name, e.g. "Prada Galleria tote".
  readonly label = input($localize`:@@wishlist.thisItem:this item`);

  protected readonly saveLabel = computed(() => $localize`:@@wishlist.save:Save ${this.label()}:item: to wishlist`);
  protected readonly removeLabel = computed(() => $localize`:@@wishlist.remove:Remove ${this.label()}:item: from wishlist`);

  protected toggle(event: Event): void {
    // The button often sits inside a card link.
    event.preventDefault();
    event.stopPropagation();
    this.pressed.emit();
  }
}
