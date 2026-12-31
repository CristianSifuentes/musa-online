import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BagSummary } from '../../../core/bag/bag.model';
import { itemCount } from '../../../shared/i18n/plurals';
import { PricePipe } from '../../../shared/pipes/price.pipe';

// The bag's "Summary" box. Musa charges the sum of the pieces and nothing
// else, so that is all it shows.
@Component({
  selector: 'app-bag-summary',
  imports: [RouterLink, PricePipe],
  templateUrl: './bag-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BagSummaryComponent {
  readonly summary = input.required<BagSummary>();
  protected readonly itemCount = itemCount;
}
