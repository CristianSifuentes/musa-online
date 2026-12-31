import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Params, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { itemCount } from '../../../shared/utils/plurals';
import { CATEGORIES, DEPARTMENTS, EDITS } from '../../data/taxonomy';
import { Department } from '../../models/catalog.model';
import { BagService } from '../../services/bag.service';
import { CatalogStore } from '../../services/catalog.store';
import { LocaleService } from '../../services/locale.service';
import { ThemeService } from '../../services/theme.service';
import { WishlistService } from '../../services/wishlist.service';

interface NavLink {
  readonly label: string;
  readonly link: string;
  readonly queryParams?: Params;
}

// The header: departments on the left, the wordmark centered, search
// and the wishlist/bag icons on the right; under it, the category row of the
// department you're in (Art by default).
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogStore);
  protected readonly bag = inject(BagService);
  protected readonly wishlist = inject(WishlistService);
  protected readonly locale = inject(LocaleService);
  protected readonly theme = inject(ThemeService);

  protected readonly departments = DEPARTMENTS;
  protected readonly menuOpen = signal(false);

  protected readonly localeLabel = $localize`:@@header.localeButton:Language: ${this.locale.language.name}:language:. Prices in US dollars`;
  protected readonly wishlistLabel = computed(() => $localize`:@@header.wishlistLink:Wishlist, ${itemCount(this.wishlist.count())}:INTERPOLATION:`);
  protected readonly bagLabel = computed(() => $localize`:@@header.bagLink:Shopping bag, ${itemCount(this.bag.count())}:INTERPOLATION:`);
  protected readonly categoriesLabel = computed(() => $localize`:@@header.categories:${this.activeInfo().label}:INTERPOLATION: categories`);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  // The department you're browsing: from the URL, or from the piece you're
  // looking at. Null on pages that belong to no department.
  protected readonly activeDepartment = computed<Department | null>(() => {
    const [first, second] = this.url().split(/[?#]/)[0].split('/').filter(Boolean);
    if (first === 'product' && second) {
      return this.catalog.find(second)?.department ?? null;
    }
    return DEPARTMENTS.find((department) => department.path === `/${first}`)?.id ?? null;
  });

  // Whose categories the second row lists: Art when there's no context.
  protected readonly activeInfo = computed(
    () => DEPARTMENTS.find((department) => department.id === this.activeDepartment()) ?? DEPARTMENTS[0]
  );

  // Keeps the term in the box while you're on its results.
  protected readonly searchTerm = computed(() => {
    const url = this.url();
    return url.startsWith('/search') ? new URLSearchParams(url.split('?')[1] ?? '').get('q') ?? '' : '';
  });

  // The category bar. An edit appears only where some piece belongs to it.
  protected readonly navLinks = computed<NavLink[]>(() => {
    const { id, path } = this.activeInfo();
    const items = `${path}/items`;
    const pieces = this.catalog.byDepartment(id);
    return [
      { label: $localize`:@@nav.all:All pieces`, link: items },
      ...CATEGORIES.filter((category) => category.department === id).map((category) => ({
        label: category.label,
        link: items,
        queryParams: { category: category.id }
      })),
      { label: $localize`:@@nav.artists:Artists`, link: `${path}/artists` },
      ...EDITS.filter((edit) => pieces.some((piece) => piece.edits.includes(edit.id))).map((edit) => ({
        label: edit.label,
        link: items,
        queryParams: { edit: edit.id }
      }))
    ];
  });

  protected search(event: Event, query: string): void {
    event.preventDefault();
    void this.router.navigate(['/search'], { queryParams: { q: query.trim() || null } });
  }
}
