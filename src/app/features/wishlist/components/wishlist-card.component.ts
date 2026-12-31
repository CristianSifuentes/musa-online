import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem } from '../../../core/catalog';
import { BagService } from '../../../core/bag/bag.service';
import { PriceTagComponent } from '../../../shared/ui/price-tag/price-tag.component';

// A saved piece: the photo with a remove button, artist, title and price (or
// "Sold out"), and "Add to bag" right on the card.
@Component({
  selector: 'app-wishlist-card',
  imports: [RouterLink, PriceTagComponent],
  template: `
    <article class="group flex h-full flex-col">
      <div class="relative">
        <a [routerLink]="['/product', item().id]" class="block aspect-[3/4] overflow-hidden bg-surface">
          <img
            [src]="item().image"
            [alt]="item().title + ', ' + item().artist"
            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            [class.opacity-50]="item().soldOut"
            [class.grayscale]="item().soldOut"
            loading="lazy"
            decoding="async"
          />
        </a>
        @if (item().soldOut) {
          <span class="absolute left-3 top-3 bg-canvas px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em]" i18n="@@product.soldOut">Sold out</span>
        }
        <button
          type="button"
          class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-canvas/90 transition-colors hover:bg-ink hover:text-canvas"
          [attr.aria-label]="removeLabel()"
          (click)="remove.emit()"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>

      <a [routerLink]="['/product', item().id]" class="block space-y-1 pt-4">
        <p class="label-caps">{{ item().artist }}</p>
        <h3 class="line-clamp-1 text-sm text-muted">{{ item().title }}</h3>
        <app-price-tag [item]="item()" />
      </a>

      @if (!item().soldOut) {
        <div class="mt-auto space-y-3 pt-5">
          <button type="button" class="btn btn-secondary w-full px-4" (click)="addToBag()">
            @if (added()) {
              <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
              <ng-container i18n="@@product.added">Added to bag</ng-container>
            } @else {
              <ng-container i18n="@@product.addToBag">Add to bag</ng-container>
            }
          </button>
        </div>
      }
    </article>
  `,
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
