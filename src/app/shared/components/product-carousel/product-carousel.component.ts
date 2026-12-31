import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import type { CatalogItem } from '../../../core/models/catalog.model';
import { ProductCardComponent } from '../product-card/product-card.component';

// A horizontal rail of product cards ("New in daily", an edit's pieces):
// scroll-snap on touch, arrow buttons on desktop that appear only when
// there's more to see, and an "Explore more" link to the full listing.
@Component({
  selector: 'app-product-carousel',
  imports: [RouterLink, ProductCardComponent],
  templateUrl: './product-carousel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCarouselComponent {
  readonly title = input.required<string>();
  readonly items = input.required<ReadonlyArray<CatalogItem>>();
  // The ids in the wishlist, and what its cards ask for.
  readonly saved = input.required<ReadonlySet<string>>();
  readonly add = output<string>();
  readonly toggleSaved = output<string>();
  readonly eyebrow = input('');
  readonly actionLabel = input($localize`:@@common.exploreMore:Explore more`);
  readonly actionLink = input<string | null>(null);
  readonly actionQuery = input<Params | null>(null);

  private readonly rail = viewChild.required<ElementRef<HTMLElement>>('rail');
  protected readonly canPrev = signal(false);
  protected readonly canNext = signal(true);

  constructor() {
    // Again when the pieces arrive: before that there is nothing to scroll.
    afterRenderEffect(() => {
      this.items();
      this.measure();
    });
  }

  protected measure(): void {
    const { scrollLeft, scrollWidth, clientWidth } = this.rail().nativeElement;
    this.canPrev.set(scrollLeft > 1);
    this.canNext.set(scrollLeft + clientWidth < scrollWidth - 1);
  }

  // Pages by most of the visible width.
  protected scroll(direction: 1 | -1): void {
    const rail = this.rail().nativeElement;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.9, behavior: reduced ? 'auto' : 'smooth' });
  }
}
