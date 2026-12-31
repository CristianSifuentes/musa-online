import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface DirectoryLink {
  readonly label: string;
  readonly link: string;
  readonly queryParams?: Params;
}

export interface DirectoryColumn {
  readonly title: string;
  readonly links: ReadonlyArray<DirectoryLink>;
}

// The quiet lists of links at the end of a department page
// (categories, artists, ideas): every one a filtered listing.
@Component({
  selector: 'app-link-directory',
  imports: [RouterLink],
  templateUrl: './link-directory.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LinkDirectoryComponent {
  readonly columns = input.required<ReadonlyArray<DirectoryColumn>>();
  readonly label = input($localize`:@@section.moreToExplore:More to explore`);
}
