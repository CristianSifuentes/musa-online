import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BagEntry, MAX_QUANTITY, clampQuantity } from '../../../core/bag/bag.model';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { PriceTagComponent } from '../../../shared/ui/price-tag/price-tag.component';

// One piece in the bag: photo, artist, title, technique and price, with the
// quantity in place, "Move to wishlist" and a remove button. Sold-out pieces
// are shown dimmed, without the quantity.
@Component({
  selector: 'app-bag-line',
  imports: [RouterLink, PriceTagComponent, PricePipe],
  template: `
    @let item = entry().item;
    <article class="grid grid-cols-[6.5rem_1fr] gap-5 py-8 sm:grid-cols-[9rem_1fr] sm:gap-8">
      <a [routerLink]="['/product', item.id]" class="block aspect-[3/4] overflow-hidden bg-surface">
        <img [src]="item.image" [alt]="item.title + ', ' + item.artist" class="h-full w-full object-cover" [class.opacity-50]="unavailable()" [class.grayscale]="unavailable()" loading="lazy" />
      </a>

      <div class="flex min-w-0 flex-col">
        <div class="flex items-start justify-between gap-4">
          <a [routerLink]="['/product', item.id]" class="min-w-0">
            <p class="label-caps">{{ item.artist }}</p>
            <h3 class="mt-1 text-sm text-muted">{{ item.title }}</h3>
            <p class="mt-1 text-xs text-muted">{{ item.technique }} · {{ item.size }}</p>
          </a>
          <button
            type="button"
            class="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center transition-colors hover:text-muted"
            [attr.aria-label]="removeLabel()"
            (click)="remove.emit()"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div class="mt-4">
          <app-price-tag [item]="item" />
        </div>

        @if (unavailable()) {
          <p class="mt-4 text-xs text-muted" i18n="@@bag.soldOutAfter">This piece sold out after you added it. It won't be part of the order.</p>
        } @else {
          <div class="mt-5 max-w-40">
            <label class="block">
              <span class="label-caps block text-muted" i18n="@@bag.quantity">Quantity</span>
              <select class="select-line mt-2 w-full border-b border-line py-2" (change)="quantity.emit(+$any($event.target).value)">
                @for (n of quantities(); track n) {
                  <option [value]="n" [selected]="entry().line.quantity === n">{{ n }}</option>
                }
              </select>
            </label>
          </div>
        }

        <div class="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
          <button type="button" class="text-xs underline underline-offset-4 transition-colors hover:text-muted" (click)="moveToWishlist.emit()" i18n="@@bag.moveToWishlist">Move to wishlist</button>
          @if (!unavailable() && entry().line.quantity > 1) {
            <p class="text-sm">{{ entry().lineTotal | price }}</p>
          }
        </div>
      </div>
    </article>
  `,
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
