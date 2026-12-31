import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, Injector, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { summarizeBag } from '../../../core/bag/bag.model';
import { BagService } from '../../../core/bag/bag.service';
import { Buyer, BuyerField, EMPTY_BUYER, OrdersService, Problem, purchaseOf, validateBuyer } from '../../../core/orders';
import { CatalogStore } from '../../../core/services/catalog.store';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { BreadcrumbComponent } from '../../../shared/ui/breadcrumb/breadcrumb.component';
import { TextFieldComponent } from '../../../shared/ui/text-field/text-field.component';

// Buying as a guest, on one page: who and where on the left, what and how
// much on the right. Nothing the buyer writes is kept in the browser.
@Component({
  selector: 'app-checkout-page',
  imports: [RouterLink, BreadcrumbComponent, TextFieldComponent, PricePipe],
  template: `
    <div class="page-container">
      <app-breadcrumb [items]="[{ label: homeLabel, link: '/' }, { label: bagLabel, link: '/bag' }, { label: title }]" />
      <h1 class="text-headline pb-8">{{ title }}</h1>

      @if (catalog.loading()) {
        <div class="h-64 animate-pulse bg-surface" aria-hidden="true"></div>
      } @else if (!summary().count) {
        <div class="border-y border-line py-20 text-center">
          <!-- If the last piece sold out while confirming, that is what to say. -->
          @if (message()) {
            <p class="text-title mx-auto max-w-xl" role="alert">{{ message() }}</p>
          } @else {
            <p class="text-title" i18n="@@checkout.nothing">There is nothing to buy in your bag</p>
          }
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a routerLink="/search" class="btn btn-primary" i18n="@@notFound.shopAll">See all pieces</a>
            <a routerLink="/bag" class="btn btn-secondary" i18n="@@checkout.toBag">Back to the bag</a>
          </div>
        </div>
      } @else {
        <form class="grid gap-12 lg:grid-cols-12 lg:gap-16" novalidate (submit)="confirm($event)">
          <div class="lg:col-span-7">
            <div class="flex flex-wrap items-center justify-between gap-4 bg-surface px-5 py-4">
              <p class="max-w-md text-sm leading-relaxed" i18n="@@checkout.demo">This is a demonstration: please use invented data.</p>
              <button type="button" class="link-cta" (click)="fillExample()" i18n="@@checkout.example">Fill in an example</button>
            </div>

            <fieldset class="mt-10">
              <legend class="label-caps" i18n="@@checkout.who">Who is it for?</legend>
              <div class="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <app-text-field label="First name" i18n-label="@@checkout.firstName" autocomplete="given-name" [value]="buyer().firstName" (valueChange)="set('firstName', $event)" [error]="errors().firstName ?? ''" />
                <app-text-field label="Last name" i18n-label="@@checkout.lastName" autocomplete="family-name" [value]="buyer().lastName" (valueChange)="set('lastName', $event)" [error]="errors().lastName ?? ''" />
                <app-text-field class="sm:col-span-2" label="Email" i18n-label="@@checkout.email" type="email" autocomplete="email" [value]="buyer().email" (valueChange)="set('email', $event)" [error]="errors().email ?? ''" />
              </div>
            </fieldset>

            <fieldset class="mt-12">
              <legend class="label-caps" i18n="@@checkout.where">Where does it go?</legend>
              <div class="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <app-text-field class="sm:col-span-2" label="Street and number" i18n-label="@@checkout.street" autocomplete="street-address" [value]="buyer().street" (valueChange)="set('street', $event)" [error]="errors().street ?? ''" />
                <app-text-field label="City" i18n-label="@@checkout.city" autocomplete="address-level2" [value]="buyer().city" (valueChange)="set('city', $event)" [error]="errors().city ?? ''" />
                <div>
                  <label for="country" class="label-caps block pt-1 text-muted" i18n="@@checkout.country">Country</label>
                  <select
                    id="country"
                    class="select-line w-full border-b py-2.5"
                    autocomplete="country-name"
                    [class.border-line]="!errors().countryId"
                    [class.border-error]="errors().countryId"
                    [attr.aria-invalid]="errors().countryId ? true : null"
                    [attr.aria-describedby]="errors().countryId ? 'country-error' : null"
                    (change)="set('countryId', +$any($event.target).value)"
                  >
                    <option value="0" [selected]="!buyer().countryId" i18n="@@checkout.choose">Choose</option>
                    @for (country of countries.value(); track country.id) {
                      <option [value]="country.id" [selected]="buyer().countryId === country.id">{{ country.name }}</option>
                    }
                  </select>
                  @if (errors().countryId) {
                    <p id="country-error" class="mt-2 text-xs text-error">{{ errors().countryId }}</p>
                  } @else if (countries.error()) {
                    <p class="mt-2 text-xs text-error" role="alert"><ng-container i18n="@@checkout.countries.failed">The countries didn't load.</ng-container>&ngsp;<button type="button" class="underline underline-offset-4" (click)="countries.reload()" i18n="@@catalog.failed.retry">Try again</button></p>
                  }
                </div>
              </div>
            </fieldset>
          </div>

          <div class="lg:col-span-5">
            <section class="border border-line p-6 sm:p-8 lg:sticky lg:top-40" aria-labelledby="summary-heading">
              <div class="flex items-center justify-between">
                <h2 id="summary-heading" class="label-caps" i18n="@@checkout.yourOrder">Your order</h2>
                <a routerLink="/bag" class="link-cta" i18n="@@checkout.edit">Change</a>
              </div>
              <ul class="mt-6 divide-y divide-line border-y border-line">
                @for (entry of summary().available; track entry.item.id) {
                  <li class="flex items-center gap-4 py-4">
                    <img [src]="entry.item.image" alt="" class="h-20 w-15 object-cover" />
                    <div class="min-w-0 flex-1">
                      <p class="label-caps">{{ entry.item.artist }}</p>
                      <p class="truncate text-sm text-muted">{{ entry.item.title }}</p>
                      <p class="text-xs text-muted" i18n="@@order.qty">Qty {{ entry.line.quantity }}</p>
                    </div>
                    <p class="text-sm">{{ entry.lineTotal | price }}</p>
                  </li>
                }
              </ul>
              <div class="mt-6 flex items-baseline justify-between">
                <span class="label-caps" i18n="@@summary.total">Total</span>
                <span class="text-xl">{{ summary().total | price }}</span>
              </div>
              @if (message()) {
                <p class="mt-6 border border-error px-4 py-3 text-sm leading-relaxed text-error" role="alert">{{ message() }}</p>
              }
              <button type="submit" class="btn btn-primary mt-6 w-full" [disabled]="placing()">
                @if (placing()) {
                  <span class="h-3.5 w-3.5 animate-spin rounded-full border border-canvas border-t-transparent" aria-hidden="true"></span>
                  <ng-container i18n="@@summary.placing">Placing your order</ng-container>
                } @else {
                  <ng-container i18n="@@checkout.confirm">Confirm order</ng-container>
                }
              </button>
              <p class="mt-3 text-center text-xs text-muted" i18n="@@checkout.noCharge">You won't be charged, and nothing will be shipped.</p>
            </section>
          </div>
        </form>
      }
    </div>
  `,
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
      this.router.navigate(['/orders', result.order.orderId, result.order.signature], { replaceUrl: true, state: { justPlaced: true } });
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
