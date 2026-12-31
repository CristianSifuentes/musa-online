import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { OrderStatus, TrackedOrder } from '../../../core/orders';
import { CatalogStore } from '../../../core/services/catalog.store';
import { MISSING_PHOTO } from '../../../core/catalog';
import { PricePipe } from '../../../shared/pipes/price.pipe';

const STEPS: ReadonlyArray<{ readonly status: OrderStatus; readonly label: string; readonly text: string }> = [
  { status: 'Created', label: $localize`:@@order.step.created:Confirmed`, text: $localize`:@@order.step.createdText:Your pieces are set aside.` },
  { status: 'Paid', label: $localize`:@@order.step.paid:Paid`, text: $localize`:@@order.step.paidText:The payment is simulated: the store marks it.` },
  { status: 'Dispatched', label: $localize`:@@order.step.dispatched:On its way`, text: $localize`:@@order.step.dispatchedText:The order left with its tracking number.` },
  { status: 'Completed', label: $localize`:@@order.step.completed:Delivered`, text: $localize`:@@order.step.completedText:That's all. Thank you.` }
];

// How often the page asks again while the order can still move.
const REFRESH_MS = 10_000;

// An order, for whoever has its link. Right after buying it says thank you
// and asks to keep the link: there is no email.
@Component({
  selector: 'app-order-page',
  imports: [RouterLink, DatePipe, PricePipe],
  template: `
    <div class="page-container">
      @if (value(); as order) {
        <section class="mx-auto max-w-2xl py-16">
          <header class="text-center">
            @if (justPlaced) {
              <svg class="mx-auto mb-8 h-16 w-16 -rotate-90" viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true">
                <circle cx="26" cy="26" r="25" pathLength="1" class="[stroke-dasharray:1] motion-safe:animate-draw motion-safe:[stroke-dashoffset:1]" />
                <path d="m16 27 7 7 13-15" transform="rotate(90 26 26)" pathLength="1" class="[stroke-dasharray:1] motion-safe:animate-draw motion-safe:[animation-delay:0.45s] motion-safe:[stroke-dashoffset:1]" />
              </svg>
            }
            <p class="label-caps text-muted" i18n="@@order.number">Order {{ order.orderId }}</p>
            <h1 class="text-headline mt-3">{{ heading() }}</h1>
            <p class="mt-3 text-sm text-muted"><ng-container i18n="@@order.to">To {{ order.city }}, {{ order.country }}</ng-container> · {{ order.orderDate | date: 'longDate' }}</p>
          </header>

          <div class="mt-10 bg-surface px-5 py-5 text-center">
            <p class="text-sm leading-relaxed" i18n="@@order.keepLink">Keep this link: it is the only way back to your order. No email is sent.</p>
            <button type="button" class="btn btn-secondary mt-4 bg-canvas" (click)="copyLink()">
              @if (copied()) {<ng-container i18n="@@order.copied">Link copied</ng-container>} @else {<ng-container i18n="@@order.copy">Copy the link</ng-container>}
            </button>
            <p class="sr-only" role="status">@if (copied()) {<ng-container i18n="@@order.copied">Link copied</ng-container>}</p>
          </div>

          @if (stopped()) {
            <p class="mt-10 border border-line px-5 py-4 text-sm leading-relaxed" i18n="@@order.stoppedText">This order won't go ahead, and nothing was charged. Its pieces are back in the store.</p>
          } @else {
            <ol class="mt-12 space-y-6" aria-label="Progress" i18n-aria-label="@@order.progress">
              @for (step of steps(); track step.status) {
                <li class="flex gap-4" [attr.aria-current]="step.current ? 'step' : null">
                  <span class="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-ink" [class.bg-ink]="step.done" aria-hidden="true"></span>
                  <span>
                    <span class="label-caps block" [class.text-muted]="!step.done">{{ step.label }}</span>
                    @if (step.done) {
                      <span class="mt-1 block text-sm text-muted">{{ step.text }}</span>
                      @if (step.status === 'Dispatched' && order.trackingNumber) {
                        <span class="mt-1 block text-sm" i18n="@@order.tracking">Tracking number: {{ order.trackingNumber }}</span>
                      }
                    } @else {
                      <span class="sr-only" i18n="@@order.pending">Pending</span>
                    }
                  </span>
                </li>
              }
            </ol>
          }

          <ul class="mt-12 divide-y divide-line border-y border-line">
            @for (line of order.lines; track line.code) {
              <li class="flex items-center gap-4 py-4">
                <img [src]="photo(line.code)" alt="" class="h-20 w-15 object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm">{{ line.name }}</p>
                  <p class="text-xs text-muted" i18n="@@order.qty">Qty {{ line.quantity }}</p>
                </div>
                <p class="text-sm">{{ line.unitPrice * line.quantity | price }}</p>
              </li>
            }
          </ul>
          <p class="mt-6 flex items-baseline justify-between"><span class="label-caps" i18n="@@summary.total">Total</span><span class="text-xl">{{ order.total | price }}</span></p>
          <p class="mt-6 text-center text-xs text-muted" i18n="@@product.demo">Demonstration store: nothing is charged or shipped</p>
          <div class="mt-10 text-center"><a routerLink="/" class="btn btn-primary" i18n="@@common.continueShopping">Continue shopping</a></div>
        </section>
      } @else if (missing()) {
        <div class="py-32 text-center">
          <h1 class="text-headline" i18n="@@order.missing.title">We can't find that order</h1>
          <p class="mt-3 text-sm text-muted" i18n="@@order.missing.text">Check that the link is complete.</p>
          <a routerLink="/" class="btn btn-primary mt-8" i18n="@@notFound.home">Back to home</a>
        </div>
      } @else if (order.error()) {
        <div class="py-32 text-center" role="alert">
          <h1 class="text-headline" i18n="@@order.failed.title">We can't show your order right now</h1>
          <p class="mt-3 text-sm text-muted" i18n="@@order.failed.text">Your order is safe. Try again in a moment.</p>
          <button type="button" class="btn btn-primary mt-8" (click)="order.reload()" i18n="@@catalog.failed.retry">Try again</button>
        </div>
      } @else {
        <div class="mx-auto my-16 h-96 max-w-2xl animate-pulse bg-surface" aria-hidden="true"></div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderPageComponent {
  private readonly catalog = inject(CatalogStore);

  // From the link: /orders/:id/:signature.
  readonly id = input.required<string>();
  readonly signature = input.required<string>();

  protected readonly order = httpResource<TrackedOrder>(
    () => `/api/shop/orders/${encodeURIComponent(this.id())}/${encodeURIComponent(this.signature())}`
  );
  // The last answer: if one of the refreshes fails, the page doesn't go away.
  protected readonly value = linkedSignal<TrackedOrder | null, TrackedOrder | null>({
    source: () => (this.order.hasValue() ? this.order.value() : null),
    computation: (order, previous) => order ?? (previous?.value?.orderId === Number(this.id()) ? previous.value : null)
  });
  protected readonly missing = computed(() => (this.order.error() as HttpErrorResponse | undefined)?.status === 404);

  // Only the navigation that follows a purchase carries it: opening the link
  // later doesn't say thank you again.
  protected readonly justPlaced = history.state?.justPlaced === true;
  protected readonly copied = signal(false);

  protected readonly stopped = computed(() => this.value()?.status === 'Cancelled' || this.value()?.status === 'Failed');
  protected readonly heading = computed(() => {
    if (this.stopped()) {
      return $localize`:@@order.stopped:Order cancelled`;
    }
    return this.justPlaced ? $localize`:@@order.thanks:Thank you, your order is placed` : $localize`:@@order.yours:How your order is going`;
  });

  protected readonly steps = computed(() => {
    const reached = STEPS.findIndex((step) => step.status === this.value()?.status);
    return STEPS.map((step, i) => ({ ...step, done: i <= reached, current: i === reached }));
  });

  constructor() {
    const timer = setInterval(() => {
      const status = this.value()?.status;
      if (!document.hidden && (status === 'Created' || status === 'Paid' || status === 'Dispatched')) {
        this.order.reload();
      }
    }, REFRESH_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected photo(code: string): string {
    return this.catalog.find(code)?.image ?? MISSING_PHOTO;
  }

  protected async copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(location.href);
      this.copied.set(true);
    } catch {
      // Without permission to copy, the address bar still has it.
    }
  }
}
