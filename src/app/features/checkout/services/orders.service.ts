import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { CatalogStore } from '../../../core/services/catalog.store';
import { Country, PlacedOrder, Problem, problemOf, Purchase } from '../models/purchase.model';
import { PurchaseAttempt } from './purchase-attempt';

// Musa gives itself 15 seconds; a little more, before calling it lost.
const ANSWER_TIMEOUT_MS = 20_000;

export type PurchaseResult = { readonly ok: true; readonly order: PlacedOrder } | { readonly ok: false; readonly problem: Problem };

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
  private readonly catalog = inject(CatalogStore);
  private readonly attempt = new PurchaseAttempt();

  // Where Musa ships to. Asked for by the page that needs it.
  countries() {
    return httpResource<Country[]>(() => '/api/shop/countries');
  }

  async buy(purchase: Purchase): Promise<PurchaseResult> {
    try {
      const headers = { 'Idempotency-Key': await this.attempt.keyFor(purchase) };
      const order = await firstValueFrom(this.http.post<PlacedOrder>('/api/shop/orders', purchase, { headers }).pipe(timeout(ANSWER_TIMEOUT_MS)));
      this.finish();
      return { ok: true, order };
    } catch (error) {
      const refusal = error instanceof HttpErrorResponse ? error : null;
      const status = refusal?.status ?? 0;
      const body: unknown = refusal?.error ?? null;
      if (status === 409) {
        this.finish();
      }
      return { ok: false, problem: problemOf(status, body, (code) => this.catalog.find(code)) };
    }
  }

  // A final answer: units or prices are not what they were.
  private finish(): void {
    this.attempt.forget();
    this.catalog.reload();
  }
}
