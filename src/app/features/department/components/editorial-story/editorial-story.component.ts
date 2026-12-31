import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

// An editorial moment ("Modern folklore"): a large photograph beside the
// story, with the edit's products projected underneath.
@Component({
  selector: 'app-editorial-story',
  imports: [RouterLink],
  templateUrl: './editorial-story.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditorialStoryComponent {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly image = input.required<string>();
  readonly alt = input.required<string>();
  readonly link = input.required<string>();
  readonly queryParams = input<Params | null>(null);
  readonly actionLabel = input($localize`:@@common.exploreMore:Explore more`);
  readonly imageSide = input<'left' | 'right'>('left');
}
