import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { summarizeBag } from '../../../../core/models/bag.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { TextFieldComponent } from '../../../../shared/components/text-field/text-field.component';
import { PricePipe } from '../../../../shared/pipes/price.pipe';
import { Buyer, BuyerField, EMPTY_BUYER, Problem, purchaseOf, validateBuyer } from '../../models/purchase.model';
import { OrdersService } from '../../services/orders.service';

// Buying as a guest, on one page: who and where on the left, what and how
// much on the right. Nothing the buyer writes is kept in the browser.
@Component({
  selector: 'app-checkout-page',
  imports: [RouterLink, BreadcrumbComponent, TextFieldComponent, PricePipe],
  templateUrl: './checkout-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckoutPageComponent {
  protected readonly catalog = inject(CatalogStore);
  private readonly bag = inject(BagService);
  private readonly orders = inject(OrdersService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly title = $localize`:@@checkout.title:Your details`;
  protected readonly homeLabel = $localize`:@@breadcrumb.home:Home`;
  protected readonly bagLabel = $localize`:@@nav.bag:Shopping bag`;

  protected readonly countries = this.orders.countries();
  protected readonly summary = computed(() => summarizeBag(this.bag.lines(), (id) => this.catalog.find(id)));

  protected readonly buyer = signal<Buyer>(EMPTY_BUYER);
  protected readonly placing = signal(false);
  private readonly tried = signal(false);
  private readonly problem = signal<Problem | null>(null);

  // After the first try, what is still wrong; and what Musa refused, until
  // that field changes.
  protected readonly errors = computed<Partial<Record<BuyerField, string>>>(() => {
    const problem = this.problem();
    return { ...(problem?.kind === 'fields' ? problem.fields : {}), ...(this.tried() ? validateBuyer(this.buyer()) : {}) };
  });
  protected readonly message = computed(() => {
    const problem = this.problem();
    return problem && problem.kind !== 'fields' ? problem.message : '';
  });

  protected set<F extends BuyerField>(field: F, value: Buyer[F]): void {
    this.buyer.update((buyer) => ({ ...buyer, [field]: value }));
    this.problem.update((problem) =>
      problem?.kind === 'fields' ? { kind: 'fields', fields: { ...problem.fields, [field]: undefined } } : problem
    );
  }

  // Nobody has to give real data to try the store.
  protected fillExample(): void {
    const mexico = this.countries.value()?.find((country) => country.name === 'México') ?? this.countries.value()?.[0];
    this.buyer.set({
      firstName: 'Andrea',
      lastName: 'Ejemplo',
      email: `andrea-${crypto.randomUUID().slice(0, 8)}@ejemplo.com`,
      street: 'Calle Inventada 123',
      city: 'Puebla',
      countryId: mexico?.id ?? 0
    });
    this.problem.set(null);
  }

  protected async confirm(event: Event): Promise<void> {
    event.preventDefault();
    if (this.placing()) {
      return;
    }
    this.tried.set(true);
    this.problem.set(null);
    if (Object.keys(validateBuyer(this.buyer())).length) {
      this.focusFirstError();
      return;
    }
    const { available, total } = this.summary();
    this.placing.set(true);
    const result = await this.orders.buy(purchaseOf(this.buyer(), available, total));
    this.placing.set(false);
    if (result.ok) {
      this.bag.removeAll(available.map((entry) => entry.item.id));
      void this.router.navigate(['/orders', result.order.orderId, result.order.signature], { replaceUrl: true, state: { justPlaced: true } });
      return;
    }
    this.problem.set(result.problem);
    if (result.problem.kind === 'fields') {
      this.focusFirstError();
    }
  }

  private focusFirstError(): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), { injector: this.injector });
  }
}
