import { SchemaPathTree, validate } from '@angular/forms/signals';
import { BuyerField, BuyerForm, buyerOf, EMPTY_BUYER, validateBuyer } from './purchase.model';

// validateBuyer's rules, for the form. A new error object every time: Angular writes
// in it the field it belongs to.
export function buyerRules(path: SchemaPathTree<BuyerForm>): void {
  for (const field of Object.keys(EMPTY_BUYER) as BuyerField[]) {
    validate(path[field], ({ valueOf }) => {
      const message = validateBuyer(buyerOf(valueOf(path)))[field];
      return message ? { kind: 'buyer', message } : undefined;
    });
  }
}
