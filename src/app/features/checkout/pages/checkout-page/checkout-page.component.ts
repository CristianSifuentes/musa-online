import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, signal } from '@angular/core';
import { form, FormField, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { summarizeBag } from '../../../../core/models/bag.model';
import { BagService } from '../../../../core/services/bag.service';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { TextFieldComponent } from '../../../../shared/components/text-field/text-field.component';
import { PricePipe } from '../../../../shared/pipes/price.pipe';
import { buyerRules } from '../../models/buyer-rules';
import { BuyerField, BuyerForm, buyerOf, EMPTY_BUYER, Problem, purchaseOf } from '../../models/purchase.model';
import { OrdersService } from '../../services/orders.service';

// Buying as a guest, on one page: who and where on the left, what and how
// much on the right. Nothing the buyer writes is kept in the browser.
@Component({
  selector: 'app-checkout-page',
  imports: [FormField, RouterLink, BreadcrumbComponent, TextFieldComponent, PricePipe],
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
  // value() throws while the request is in error, and would take the page with it.
  protected readonly countryList = computed(() => (this.countries.hasValue() ? this.countries.value() : []));
  protected readonly summary = computed(() => summarizeBag(this.bag.lines(), (id) => this.catalog.find(id)));

  private readonly buyer = signal<BuyerForm>(EMPTY_BUYER);
  protected readonly form = form(this.buyer, buyerRules);
  protected readonly placing = computed(() => this.form().submitting());
  private readonly tried = signal(false);
  private readonly problem = signal<Problem | null>(null);
  // What the buyer had written when Musa refused it.
  private readonly refused = signal<BuyerForm>(EMPTY_BUYER);

  // After the first try, what is still wrong; and what Musa refused, until
  // that field changes. The refusal isn't given to Angular: it would keep the
  // form from being sent again until something is edited (angular#67882).
  protected readonly errors = computed<Partial<Record<BuyerField, string>>>(() => {
    const problem = this.problem();
    const errors: Partial<Record<BuyerField, string>> = {};
    for (const field of Object.keys(EMPTY_BUYER) as BuyerField[]) {
      const refusal = problem?.kind === 'fields' && this.refused()[field] === this.buyer()[field] ? problem.fields[field] : undefined;
      errors[field] = (this.tried() ? this.form[field]().errors()[0]?.message : undefined) ?? refusal;
    }
    return errors;
  });
  protected readonly message = computed(() => {
    const problem = this.problem();
    return problem && problem.kind !== 'fields' ? problem.message : '';
  });

  // Nobody has to give real data to try the store.
  protected fillExample(): void {
    const mexico = this.countryList().find((country) => country.name === 'México') ?? this.countryList().at(0);
    this.buyer.set({
      firstName: 'Andrea',
      lastName: 'Ejemplo',
      email: `andrea-${crypto.randomUUID().slice(0, 8)}@ejemplo.com`,
      street: 'Calle Inventada 123',
      city: 'Puebla',
      countryId: String(mexico?.id ?? '')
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
    if (this.form().invalid()) {
      this.focusFirstError();
      return;
    }
    // The bag may change while Musa answers: this is what was confirmed.
    const { available, total } = this.summary();
    const buyer = this.buyer();
    await submit(this.form, async () => {
      const result = await this.orders.buy(purchaseOf(buyerOf(buyer), available, total));
      if (result.ok) {
        this.bag.removeAll(available.map((entry) => entry.item.id));
        void this.router.navigate(['/orders', result.order.orderId, result.order.signature], { replaceUrl: true, state: { justPlaced: true } });
        return;
      }
      this.refused.set(buyer);
      this.problem.set(result.problem);
      if (result.problem.kind === 'fields') {
        this.focusFirstError();
      }
    });
  }

  private focusFirstError(): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), { injector: this.injector });
  }
}
