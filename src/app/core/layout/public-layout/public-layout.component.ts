import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CatalogStore } from '../../services/catalog.store';
import { LocaleService } from '../../services/locale.service';
import { LocalePickerComponent } from '../locale-picker/locale-picker.component';
import { ServiceLinksComponent } from '../service-links/service-links.component';
import { SiteFooterComponent } from '../site-footer/site-footer.component';
import { SiteHeaderComponent } from '../site-header/site-header.component';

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
