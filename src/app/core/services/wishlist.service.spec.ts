import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WishlistService } from './wishlist.service';

class MemoryStorage {
  private readonly data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => void this.data.set(key, value);
}

describe('WishlistService', () => {
  beforeEach(() => vi.stubGlobal('localStorage', new MemoryStorage()));

  it('shows the last saved first and remembers them on the next visit', () => {
    const wishlist = new WishlistService();
    wishlist.toggle('a');
    wishlist.toggle('b');
    expect(wishlist.items()).toEqual(['b', 'a']);
    expect(new WishlistService().items()).toEqual(['b', 'a']);
    wishlist.toggle('a');
    expect(wishlist.count()).toBe(1);
  });

  it('puts a removed piece back where it was', () => {
    const wishlist = new WishlistService();
    ['a', 'b', 'c'].forEach((id) => wishlist.toggle(id));
    const index = wishlist.indexOf('b');
    wishlist.remove('b');
    wishlist.restore('b', index);
    expect(wishlist.items()).toEqual(['c', 'b', 'a']);
  });

  it('works when the browser blocks storage or holds something else', () => {
    localStorage.setItem('musa-online.wishlist.v1', '{"no":"a list"}');
    expect(new WishlistService().count()).toBe(0);
    vi.stubGlobal('localStorage', undefined);
    const wishlist = new WishlistService();
    wishlist.toggle('a');
    expect(wishlist.has('a')).toBe(true);
  });

  it('adds to what another tab saved, even if the notice never came', () => {
    const [here, there] = [new WishlistService(), new WishlistService()];
    here.toggle('a');
    there.toggle('b'); // it still thinks the list is empty
    expect(new WishlistService().items()).toEqual(['b', 'a']);
    expect(there.items()).toEqual(['b', 'a']);
    here.remove('a'); // and this one doesn't know about b
    expect(new WishlistService().items()).toEqual(['b']);
  });
});
