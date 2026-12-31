import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface Crumb {
  readonly label: string;
  readonly link?: string;
  readonly queryParams?: Params;
}

// Home / Women / Clothing — the last crumb is the current page.
@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink],
  templateUrl: './breadcrumb.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BreadcrumbComponent {
  readonly items = input.required<ReadonlyArray<Crumb>>();
}
