import { describe, expect, it } from 'vitest';
import { piece } from '../../../core/utils/testing';
import { Buyer, problemOf, purchaseOf, validateBuyer } from './purchase.model';

const buyer: Buyer = { firstName: ' Ana ', lastName: 'Ruiz', email: 'ana@ejemplo.com', street: 'Calle 1', city: 'Puebla', countryId: 5 };
const find = (code: string) => (code === 'PINT-101' ? piece({ title: 'Lluvia' }) : undefined);

describe('validateBuyer', () => {
  it('says what is missing, in its field', () => {
    expect(validateBuyer(buyer)).toEqual({});
    expect(Object.keys(validateBuyer({ ...buyer, firstName: ' ', city: '', countryId: 0 }))).toEqual(['firstName', 'city', 'countryId']);
    expect(validateBuyer({ ...buyer, street: 'x'.repeat(201) }).street).toContain('200');
    for (const email of ['ana', 'ana@ejemplo', 'ana ruiz@ejemplo.com', 'ana@ejemplo.']) expect(validateBuyer({ ...buyer, email }).email).toBeTruthy();
  });
});

describe('purchaseOf', () => {
  it('sends trimmed data, the pieces by code and the total the buyer saw', () => {
    const entry = { line: { id: 'PINT-101', quantity: 2 }, index: 0, item: piece(), lineTotal: 200 };
    expect(purchaseOf(buyer, [entry], 200)).toMatchObject({ firstName: 'Ana', lines: [{ code: 'PINT-101', quantity: 2 }], expectedTotal: 200 });
  });
});

describe('problemOf', () => {
  it('puts what Musa refuses in its field, without saying why an email is refused', () => {
    const problem = problemOf(400, { errors: { Email: ['No se puede comprar con este correo.'], City: ['Muy larga.'] } }, find);
    expect(problem).toEqual({ kind: 'fields', fields: { email: "This email can't be used. Try another one.", city: 'Muy larga.' } });
    expect(problemOf(400, { errors: { Lines: ['x'] } }, find).kind).toBe('bag');
  });

  it('names the piece that sold out', () => {
    expect(problemOf(409, { code: 'sold_out', codes: ['PINT-101'] }, find)).toMatchObject({ kind: 'bag', message: expect.stringContaining('Lluvia') as string });
    expect(problemOf(409, { code: 'sold_out', codes: [] }, find).kind).toBe('bag');
    expect(problemOf(409, { code: 'price_changed' }, find).kind).toBe('bag');
  });

  it('invites to try again when there is no answer, and says it is safe', () => {
    for (const status of [0, 500, 503]) expect(problemOf(status, null, find)).toMatchObject({ kind: 'retry', message: expect.stringContaining("won't be made twice") as string });
  });
});
