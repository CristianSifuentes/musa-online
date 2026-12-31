import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface HeroAction {
  readonly label: string;
  readonly link: string;
  readonly queryParams?: Params;
}

export interface HeroStat {
  readonly value: string;
  readonly label: string;
}

// The editorial hero every department opens with: full-bleed photography,
// a left-to-right scrim, light display type and up to two actions.
@Component({
  selector: 'app-page-hero',
  imports: [RouterLink],
  templateUrl: './page-hero.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PageHeroComponent {
  readonly image = input.required<string>();
  readonly alt = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly primary = input.required<HeroAction>();
  readonly secondary = input<HeroAction | null>(null);
  readonly stats = input<ReadonlyArray<HeroStat>>([]);
}
