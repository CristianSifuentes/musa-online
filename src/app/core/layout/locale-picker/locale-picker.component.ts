import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { LANGUAGES } from '../../models/locale.model';
import { LocaleService } from '../../services/locale.service';

// The language selector, a drawer from the right on the native <dialog>
// (focus trap, Esc, inert page). A language loads the same page in its build.
@Component({
  selector: 'app-locale-picker',
  templateUrl: './locale-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LocalePickerComponent {
  protected readonly locale = inject(LocaleService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly languages = LANGUAGES;

  constructor() {
    // The service decides; the browser's dialog follows.
    afterRenderEffect(() => {
      const dialog = this.dialog().nativeElement;
      const open = this.locale.pickerOpen();
      if (open && !dialog.open) {
        dialog.showModal();
      } else if (!open && dialog.open) {
        dialog.close();
      }
    });
  }

  // A click on the dialog element itself is a click on its backdrop.
  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.locale.closePicker();
    }
  }
}
