import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BagSummary } from '../../../core/bag/bag.model';
import { itemCount } from '../../../shared/i18n/plurals';
import { PricePipe } from '../../../shared/pipes/price.pipe';

// The bag's "Summary" box. Musa charges the sum of the pieces and nothing
// else, so that is all it shows.
@Component({
  selector: 'app-bag-summary',
  imports: [PricePipe],
  template: `
    <section class="border border-line p-6 sm:p-8" aria-labelledby="summary-heading">
      <h2 id="summary-heading" class="label-caps" i18n="@@summary.title">Summary</h2>
      <p class="mt-6 text-sm text-muted">{{ itemCount(summary().count) }}</p>
      <div class="mt-6 flex items-baseline justify-between border-t border-line pt-6">
        <span class="label-caps" i18n="@@summary.total">Total</span>
        <span class="text-xl">{{ summary().total | price }}</span>
      </div>
      <p class="mt-1 text-right text-xs text-muted" i18n="@@summary.demo">Demonstration: it won't be charged</p>
      <button type="button" class="btn btn-primary mt-6 w-full" disabled i18n="@@summary.continue">Continue</button>
      <p class="mt-3 text-xs text-muted" i18n="@@summary.soon">Buying is not open yet.</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BagSummaryComponent {
  readonly summary = input.required<BagSummary>();
  protected readonly itemCount = itemCount;
}
