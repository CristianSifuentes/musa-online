import { describe, expect, it } from 'vitest';
import { piece } from '../catalog/testing';
import { addLine, changeQuantity, isBagLine, summarizeBag } from './bag.model';

describe('the bag', () => {
  it('adds the same piece as more units, never more than there are nor than Musa sells', () => {
    expect(addLine([{ id: 'a', quantity: 1 }], 'a', 100)).toEqual([{ id: 'a', quantity: 2 }]);
    expect(addLine([{ id: 'a', quantity: 1 }], 'a', 1)).toEqual([{ id: 'a', quantity: 1 }]);
    expect(addLine([{ id: 'a', quantity: 10 }], 'a', 100)).toEqual([{ id: 'a', quantity: 10 }]);
    expect(addLine([{ id: 'a', quantity: 1 }], 'b', 5)).toHaveLength(2);
  });

  it('keeps the quantity between one and what is left', () => {
    const lines = [{ id: 'a', quantity: 2 }];
    expect(changeQuantity(lines, 0, 0, 5)[0].quantity).toBe(1);
    expect(changeQuantity(lines, 0, 9, 5)[0].quantity).toBe(5);
  });

  it('adds up what can be bought and sets apart what sold out', () => {
    const pieces = [piece({ id: 'a', price: 1450, stock: 1 }), piece({ id: 'b', price: 38, stock: 3 }), piece({ id: 'c', price: 500, stock: 0 })];
    const summary = summarizeBag([{ id: 'a', quantity: 1 }, { id: 'b', quantity: 5 }, { id: 'c', quantity: 1 }, { id: 'gone', quantity: 1 }], (id) => pieces.find((item) => item.id === id));
    expect(summary.total).toBe(1450 + 38 * 3); // only 3 are left of the 5
    expect(summary.count).toBe(4);
    expect(summary.unavailable.map((entry) => entry.item.id)).toEqual(['c']);
  });

  it('trusts nothing it reads from the browser', () => {
    expect([null, {}, { id: 'a' }, { id: 'a', quantity: 0 }, { id: 'a', quantity: 1.5 }, { id: 1, quantity: 1 }].some(isBagLine)).toBe(false);
    expect(isBagLine({ id: 'a', quantity: 2 })).toBe(true);
  });
});
