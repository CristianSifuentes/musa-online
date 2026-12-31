import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { PricePipe } from '../../../../shared/pipes/price.pipe';

// A designer tile: the house's newest piece, its name over a scrim, and a
// "from" price. Leads to that designer's listing.
@Component({
  selector: 'app-designer-card',
  imports: [RouterLink, PricePipe],
  templateUrl: './designer-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DesignerCardComponent {
  readonly name = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly image = input.required<string>();
  readonly link = input.required<string>();
  readonly queryParams = input<Params | null>(null);
  readonly from = input<number | null>(null);
}
