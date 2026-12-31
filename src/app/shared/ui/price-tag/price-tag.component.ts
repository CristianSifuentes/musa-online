import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CatalogItem } from '../../../core/catalog/catalog.model';
import { PricePipe } from '../../pipes/price.pipe';

// A piece's price, or "Sold out" when there are no units left.
@Component({
  selector: 'app-price-tag',
  imports: [PricePipe],
  template: `
    @if (item().soldOut) {
      <p class="text-muted" [class.text-sm]="size() === 'sm'" [class.text-xl]="size() === 'lg'" i18n="@@product.soldOut">Sold out</p>
    } @else {
      <p [class.text-sm]="size() === 'sm'" [class.text-xl]="size() === 'lg'">{{ item().price | price }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PriceTagComponent {
  readonly item = input.required<Pick<CatalogItem, 'price' | 'soldOut'>>();
  readonly size = input<'sm' | 'lg'>('sm');
}
