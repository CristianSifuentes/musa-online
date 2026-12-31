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
  templateUrl: './public-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PublicLayoutComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly locale = inject(LocaleService);
}
