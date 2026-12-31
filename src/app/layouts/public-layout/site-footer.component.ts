import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { CATEGORIES, DEPARTMENTS } from '../../core/catalog';
import { LocaleService } from '../../core/locale';
import { ThemeService } from '../../core/theme';

interface FooterLink {
  readonly label: string;
  readonly link: string;
  readonly queryParams?: Params;
}

interface FooterColumn {
  readonly title: string;
  readonly links: ReadonlyArray<FooterLink>;
}

// Every link leads somewhere: the departments with their categories, and what
// the visitor has saved. Then what this store is, the language and the theme.
@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  template: `
    <footer class="border-t border-line bg-surface">
      <div class="page-container py-16">
        <div class="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          @for (column of columns; track column.title) {
            <nav [attr.aria-label]="column.title">
              <h2 class="label-caps mb-6">{{ column.title }}</h2>
              <ul class="space-y-3 text-sm text-muted">
                @for (link of column.links; track link.label) {
                  <li><a class="transition-colors hover:text-ink" [routerLink]="link.link" [queryParams]="link.queryParams">{{ link.label }}</a></li>
                }
              </ul>
            </nav>
          }
        </div>
      </div>

      <div class="border-t border-line">
        <div class="page-container grid gap-8 py-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div class="max-w-3xl space-y-4">
            <p class="text-xs leading-relaxed text-muted" i18n="@@footer.demo">
              Demonstration store. The pieces, the artists and the photos are invented; the photos were made with artificial intelligence. Nothing is charged or shipped.
            </p>
            <p class="text-xs leading-relaxed text-muted" i18n="@@footer.data">Please don't enter real personal data.</p>
          </div>
          <div class="flex flex-col gap-6 lg:items-end">
            <button
              type="button"
              class="flex items-center gap-3 border border-line bg-canvas px-4 py-3 text-left text-xs transition-colors hover:border-ink"
              [attr.aria-label]="localeLabel"
              (click)="locale.openPicker()"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>
              <span>
                <span class="block">{{ locale.language.nativeName }}</span>
                <span class="block text-muted" i18n="@@footer.currency">Prices in USD</span>
              </span>
            </button>
            <button
              type="button"
              class="flex items-center gap-3 border border-line bg-canvas px-4 py-3 text-left text-xs transition-colors hover:border-ink"
              aria-label="Dark theme"
              i18n-aria-label="@@theme.dark"
              [attr.aria-pressed]="theme.dark()"
              (click)="theme.toggle()"
            >
              <svg class="h-5 w-5 dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" /></svg>
              <svg class="hidden h-5 w-5 dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>
              <span>
                <span class="block" i18n="@@theme.title">Theme</span>
                <span class="block text-muted">@if (theme.dark()) {<ng-container i18n="@@theme.darkShort">Dark</ng-container>} @else {<ng-container i18n="@@theme.light">Light</ng-container>}</span>
              </span>
            </button>
            <span class="select-none text-sm font-light uppercase tracking-[0.08em] text-muted" aria-hidden="true">Musa</span>
          </div>
        </div>
      </div>
    </footer>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SiteFooterComponent {
  protected readonly locale = inject(LocaleService);
  protected readonly theme = inject(ThemeService);
  protected readonly localeLabel = $localize`:@@footer.localeButton:Change language. Now: ${this.locale.language.name}:language:`;

  protected readonly columns: ReadonlyArray<FooterColumn> = [
    ...DEPARTMENTS.map((department) => ({
      title: department.label,
      links: [
        { label: $localize`:@@nav.all:All pieces`, link: `${department.path}/items` },
        ...CATEGORIES.filter((category) => category.department === department.id).map((category) => ({
          label: category.label,
          link: `${department.path}/items`,
          queryParams: { category: category.id }
        })),
        { label: $localize`:@@nav.artists:Artists`, link: `${department.path}/artists` }
      ]
    })),
    {
      title: $localize`:@@footer.yours:Yours`,
      links: [
        { label: $localize`:@@nav.bag:Shopping bag`, link: '/bag' },
        { label: $localize`:@@nav.wishlist:Wishlist`, link: '/wishlist' }
      ]
    }
  ];
}
