import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '../../../../core/services/catalog.store';
import { MISSING_PHOTO } from '../../../../core/utils/assemble';
import { PricePipe } from '../../../../shared/pipes/price.pipe';
import { OrderStatus, TrackedOrder } from '../../models/tracked-order.model';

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
  templateUrl: './order-page.component.html',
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
  protected readonly justPlaced = (history.state as { justPlaced?: boolean } | null)?.justPlaced === true;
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
