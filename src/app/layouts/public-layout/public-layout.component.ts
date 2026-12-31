import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LocaleService } from '../../core/locale';
import { CatalogStore } from '../../core/services/catalog.store';
import { LocalePickerComponent } from './locale/locale-picker.component';
import { ServiceLinksComponent } from './service-links.component';
import { SiteFooterComponent } from './site-footer.component';
import { SiteHeaderComponent } from './site-header.component';

// The storefront shell. Pages render their own page-container, so
// full-bleed sections and framed content can mix.
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, SiteHeaderComponent, ServiceLinksComponent, SiteFooterComponent, LocalePickerComponent],
  template: `
    <app-site-header />
    <main id="main">
      @if (catalog.failed()) {
        <section class="page-container py-24 text-center" role="alert">
          <h1 class="text-headline" i18n="@@catalog.failed.title">We can't show the pieces right now</h1>
          <p class="mt-3 text-sm text-muted" i18n="@@catalog.failed.text">Musa isn't answering. Your bag and wishlist are safe.</p>
          <button type="button" class="btn btn-primary mt-8" (click)="catalog.reload()" i18n="@@catalog.failed.retry">Try again</button>
        </section>
      } @else {
        <router-outlet />
      }
    </main>
    <div class="mt-24">
      <app-service-links />
      <app-site-footer />
    </div>
    <!-- Ships in its own chunk: fetched when the browser is idle. -->
    @defer (when locale.pickerOpen(); prefetch on idle) {
      <app-locale-picker />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PublicLayoutComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly locale = inject(LocaleService);
}
