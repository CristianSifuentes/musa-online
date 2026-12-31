import { DOCUMENT } from '@angular/common';
import { inject, Injectable, LOCALE_ID, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageId, languageInfo, languagePath, toLanguage } from '../models/locale.model';

// The visitor's language is the build being served. Choosing the other one
// loads the same page from its build.
@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly languageId = toLanguage(inject(LOCALE_ID));
  private readonly open = signal(false);

  readonly language = languageInfo(this.languageId);
  // Whether the language selector is showing.
  readonly pickerOpen = this.open.asReadonly();

  setLanguage(id: LanguageId): void {
    if (id !== this.languageId) {
      this.document.defaultView?.location.assign(languagePath(id) + this.router.url);
    }
  }

  openPicker(): void {
    this.open.set(true);
  }

  closePicker(): void {
    this.open.set(false);
  }
}
