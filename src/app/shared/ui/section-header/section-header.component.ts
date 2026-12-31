import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

// Eyebrow + headline + optional description, with an optional "View all"
// link on the right. Every section in the app opens with this.
@Component({
  selector: 'app-section-header',
  imports: [RouterLink],
  templateUrl: './section-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SectionHeaderComponent {
  readonly title = input.required<string>();
  readonly eyebrow = input('');
  readonly description = input('');
  readonly actionLabel = input('');
  readonly actionLink = input<string | null>(null);
  readonly actionQuery = input<Params | null>(null);
  readonly align = input<'start' | 'center'>('start');
}
