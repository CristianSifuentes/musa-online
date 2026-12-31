import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// A quiet row of artists’ names between sections.
@Component({
  selector: 'app-brand-strip',
  templateUrl: './brand-strip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BrandStripComponent {
  readonly brands = input.required<ReadonlyArray<string>>();
}
