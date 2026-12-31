import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// A quiet row of artists’ names between sections.
@Component({
  selector: 'app-brand-strip',
  template: `
    <section class="border-y border-line py-10" aria-label="Artists" i18n-aria-label="@@nav.artists">
      <ul class="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
        @for (brand of brands(); track brand) {
          <li class="label-caps tracking-[0.25em] text-muted">{{ brand }}</li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BrandStripComponent {
  readonly brands = input.required<ReadonlyArray<string>>();
}
