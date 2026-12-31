import { CatalogItem } from '../catalog/catalog.model';
import { BagEntry } from '../bag/bag.model';

export interface Country {
  readonly id: number;
  readonly name: string;
}

export interface Buyer {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly street: string;
  readonly city: string;
  readonly countryId: number;
}
export type BuyerField = keyof Buyer;

export const EMPTY_BUYER: Buyer = { firstName: '', lastName: '', email: '', street: '', city: '', countryId: 0 };

// What POST /api/shop/orders takes. expectedTotal is what the buyer saw: if
// Musa's total is another one, there is no order.
export interface Purchase extends Buyer {
  readonly lines: ReadonlyArray<{ readonly code: string; readonly quantity: number }>;
  readonly expectedTotal: number;
}

export interface PlacedOrder {
  readonly orderId: number;
  readonly total: number;
  readonly signature: string;
}

export type OrderStatus = 'Created' | 'Paid' | 'Dispatched' | 'Completed' | 'Cancelled' | 'Failed';

export interface TrackedOrder {
  readonly orderId: number;
  readonly orderDate: string;
  readonly status: OrderStatus;
  readonly total: number;
  readonly city: string;
  readonly country: string;
  readonly trackingNumber: string | null;
  readonly lines: ReadonlyArray<{ readonly code: string; readonly name: string; readonly quantity: number; readonly unitPrice: number }>;
}

export function purchaseOf(buyer: Buyer, entries: readonly BagEntry[], expectedTotal: number): Purchase {
  return {
    firstName: buyer.firstName.trim(),
    lastName: buyer.lastName.trim(),
    email: buyer.email.trim(),
    street: buyer.street.trim(),
    city: buyer.city.trim(),
    countryId: buyer.countryId,
    lines: entries.map((entry) => ({ code: entry.item.id, quantity: entry.line.quantity })),
    expectedTotal
  };
}

const REQUIRED = $localize`:@@checkout.error.required:This is needed to place the order.`;
const LIMITS: Partial<Record<BuyerField, number>> = { firstName: 60, lastName: 60, email: 120, street: 200, city: 60 };

// The same rules Musa applies, said before sending. Musa has the last word.
export function validateBuyer(buyer: Buyer): Partial<Record<BuyerField, string>> {
  const errors: Partial<Record<BuyerField, string>> = {};
  for (const [field, limit] of Object.entries(LIMITS) as [Exclude<BuyerField, 'countryId'>, number][]) {
    const value = buyer[field].trim();
    if (!value) {
      errors[field] = REQUIRED;
    } else if (value.length > limit) {
      errors[field] = $localize`:@@checkout.error.long:At most ${limit}:limit: characters.`;
    }
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(buyer.email.trim())) {
    errors.email = $localize`:@@checkout.error.email:This doesn't look like an email address.`;
  }
  if (!buyer.countryId) {
    errors.countryId = $localize`:@@checkout.error.country:Choose a country.`;
  }
  return errors;
}

export type Problem =
  // Something the buyer wrote.
  | { readonly kind: 'fields'; readonly fields: Partial<Record<BuyerField, string>> }
  // The bag no longer matches Musa: nothing was ordered.
  | { readonly kind: 'bag'; readonly message: string }
  // No answer, or not a useful one: trying again is safe.
  | { readonly kind: 'retry'; readonly message: string };

// Turns Musa's refusal into something the page can show.
export function problemOf(status: number, body: unknown, find: (code: string) => CatalogItem | undefined): Problem {
  const { errors, code, codes } = (body ?? {}) as { errors?: Record<string, string[]>; code?: string; codes?: string[] };
  if (status === 400 && errors) {
    const fields: Partial<Record<BuyerField, string>> = {};
    for (const field of Object.keys(EMPTY_BUYER) as BuyerField[]) {
      const messages = errors[field.charAt(0).toUpperCase() + field.slice(1)];
      if (messages) {
        fields[field] = field === 'email' ? $localize`:@@checkout.error.emailRefused:This email can't be used. Try another one.` : messages.join(' ');
      }
    }
    if (Object.keys(fields).length) {
      return { kind: 'fields', fields };
    }
    return { kind: 'bag', message: $localize`:@@checkout.problem.bag:Something in your bag can't be bought. Check it and try again.` };
  }
  if (status === 409) {
    const titles = (codes ?? []).flatMap((piece) => find(piece)?.title ?? []).join(', ');
    switch (code) {
      case 'sold_out':
        return { kind: 'bag', message: titles ? $localize`:@@checkout.problem.soldOut:Someone got there first: there aren't enough left of ${titles}:pieces:. Nothing was ordered.` : $localize`:@@checkout.problem.soldOutAny:Someone got there first: a piece in your bag sold out. Nothing was ordered.` };
      case 'price_changed':
        return { kind: 'bag', message: $localize`:@@checkout.problem.price:The price changed while you were buying. Nothing was ordered: check the new total before you confirm.` };
      case 'unavailable':
        return { kind: 'bag', message: $localize`:@@checkout.problem.unavailable:A piece in your bag is no longer in the store. Nothing was ordered.` };
      default:
        return { kind: 'retry', message: $localize`:@@checkout.problem.cancelled:That order was cancelled. Confirm again to place a new one.` };
    }
  }
  if (status === 401) {
    return { kind: 'retry', message: $localize`:@@checkout.problem.access:Your access to the demonstration ended. Reload the page to enter again: your bag is safe.` };
  }
  return { kind: 'retry', message: $localize`:@@checkout.problem.noAnswer:Musa didn't answer in time. Try again: even if the order was already made, it won't be made twice.` };
}
