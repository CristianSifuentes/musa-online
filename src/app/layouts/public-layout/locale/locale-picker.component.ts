import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, viewChild } from '@angular/core';
import { LANGUAGES, LocaleService } from '../../../core/locale';

// The language selector, a drawer from the right on the native <dialog>
// (focus trap, Esc, inert page). A language loads the same page in its build.
@Component({
  selector: 'app-locale-picker',
  template: `
    <dialog
      #dialog
      class="ml-auto mr-0 h-dvh max-h-none w-full max-w-md bg-canvas p-0 text-ink backdrop:bg-black/50 motion-safe:animate-drawer-in motion-safe:backdrop:animate-fade-in"
      aria-labelledby="locale-title"
      (close)="locale.closePicker()"
      (click)="closeOnBackdrop($event)"
    >
      <div class="px-6 py-6 sm:px-10">
        <div class="flex items-center justify-between">
          <h2 id="locale-title" class="label-caps" i18n="@@locale.language">Language</h2>
          <button type="button" class="-mr-2 flex h-10 w-10 items-center justify-center transition-colors hover:text-muted" aria-label="Close" i18n-aria-label="@@common.close" (click)="locale.closePicker()">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <p class="py-6 text-sm leading-relaxed text-muted" i18n="@@locale.languageIntro">Choose the language you want to browse the site in.</p>
        <ul class="border-t border-line">
          @for (language of languages; track language.id) {
            <li>
              <button
                type="button"
                class="group flex w-full items-center justify-between gap-4 border-b border-line py-5 text-left"
                [attr.aria-pressed]="language.id === locale.language.id"
                (click)="locale.setLanguage(language.id)"
              >
                <span class="text-base transition-colors group-hover:text-muted" [attr.lang]="language.id" [class.font-medium]="language.id === locale.language.id">{{ language.nativeName }}</span>
                @if (language.id === locale.language.id) {
                  <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                }
              </button>
            </li>
          }
        </ul>
        <p class="mt-6 bg-surface px-4 py-3 text-xs leading-relaxed text-muted" i18n="@@locale.languageNote">
          The page reloads in the language you choose. Your bag and wishlist stay as they are. Prices are always in US dollars.
        </p>
      </div>
    </dialog>
  `,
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
