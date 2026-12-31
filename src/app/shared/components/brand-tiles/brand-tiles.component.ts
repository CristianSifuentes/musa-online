import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface BrandTile {
  readonly name: string;
  readonly image: string;
  readonly link: string;
  readonly queryParams?: Params;
}

// "Trending brands": large tiles with the house name set across the photo.
@Component({
  selector: 'app-brand-tiles',
  imports: [RouterLink],
  templateUrl: './brand-tiles.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BrandTilesComponent {
  readonly title = input($localize`:@@section.featuredArtists:Featured artists`);
  readonly brands = input.required<ReadonlyArray<BrandTile>>();
  readonly actionLabel = input($localize`:@@section.allArtists:All artists`);
  readonly actionLink = input<string | null>(null);
}
