import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { CatalogItem } from '../../../core/models/catalog.model';
import { PricePipe } from '../../pipes/price.pipe';

// A piece's price, or "Sold out" when there are no units left.
@Component({
  selector: 'app-price-tag',
  imports: [PricePipe],
  templateUrl: './price-tag.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PriceTagComponent {
  readonly item = input.required<Pick<CatalogItem, 'price' | 'soldOut'>>();
  readonly size = input<'sm' | 'lg'>('sm');
}
