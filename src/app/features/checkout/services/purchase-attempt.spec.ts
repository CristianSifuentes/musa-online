import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PurchaseAttempt } from './purchase-attempt';

let saved: Map<string, string>;
let n = 0;
const attempt = () => new PurchaseAttempt(() => `key-${++n}`);
const purchase = { email: 'ana@ejemplo.com', lines: [{ code: 'PINT-101', quantity: 1 }], expectedTotal: 1450 };

describe('PurchaseAttempt', () => {
  beforeEach(() => {
    saved = new Map();
    vi.stubGlobal('sessionStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the key for the same purchase, also after a reload', async () => {
    const key = await attempt().keyFor(purchase);
    expect(await attempt().keyFor(structuredClone(purchase))).toBe(key);
  });

  it('is another purchase if anything changes, or once Musa has answered', async () => {
    const one = attempt();
    const key = await one.keyFor(purchase);
    expect(await one.keyFor({ ...purchase, expectedTotal: 1500 })).not.toBe(key);
    const again = await one.keyFor(purchase);
    one.forget();
    expect(await one.keyFor(purchase)).not.toBe(again);
  });

  it('never keeps the buyer’s data, and works without storage', async () => {
    await attempt().keyFor(purchase);
    expect([...saved.values()].join()).not.toContain('ana');
    vi.stubGlobal('sessionStorage', undefined);
    const one = attempt();
    expect(await one.keyFor(purchase)).toBe(await one.keyFor(purchase));
  });
});
