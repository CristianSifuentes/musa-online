import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface EditTile {
  readonly label: string;
  readonly image: string;
  readonly link: string;
  readonly queryParams?: Params;
}

// "Trending now": four photo tiles, each a doorway into an edit or a
// designer, with its name in label caps underneath.
@Component({
  selector: 'app-edit-tiles',
  imports: [RouterLink],
  templateUrl: './edit-tiles.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditTilesComponent {
  readonly title = input($localize`:@@section.waysIn:Ways in`);
  readonly tiles = input.required<ReadonlyArray<EditTile>>();
}
