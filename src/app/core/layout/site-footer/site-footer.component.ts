import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { CATEGORIES, DEPARTMENTS } from '../../data/taxonomy';
import { LocaleService } from '../../services/locale.service';
import { ThemeService } from '../../services/theme.service';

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
  templateUrl: './site-footer.component.html',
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
