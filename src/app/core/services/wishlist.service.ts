import { computed, Injectable, signal } from '@angular/core';
import { latestList, onListChange, readList, writeList } from '../utils/stored-list';

const STORAGE_KEY = 'musa-online.wishlist.v1';
const isId = (value: unknown): value is string => typeof value === 'string';

// App-wide wishlist: every heart reads and writes here, so the same piece is
// saved on every page and the header count stays in sync. There are no
// accounts: it belongs to this browser, and its tabs share it.
@Injectable({ providedIn: 'root' })
export class WishlistService {
  // Ordered, oldest first.
  private readonly ids = signal<readonly string[]>([...new Set(readList(STORAGE_KEY, isId))]);
  readonly saved = computed<ReadonlySet<string>>(() => new Set(this.ids()));

  readonly count = computed(() => this.ids().length);
  // Most recently saved first, as the wishlist page shows them.
  readonly items = computed(() => [...this.ids()].reverse());

  constructor() {
    onListChange(STORAGE_KEY, isId, (ids) => this.ids.set(ids));
  }

  has(id: string): boolean {
    return this.saved().has(id);
  }

  toggle(id: string): void {
    // What the heart showed decides, whatever another tab did meanwhile.
    const others = this.latest().filter((saved) => saved !== id);
    this.save(this.has(id) ? others : [...others, id]);
  }

  remove(id: string): void {
    this.save(this.latest().filter((saved) => saved !== id));
  }

  // Puts a removed piece back where it was (the page's "Undo").
  restore(id: string, index: number): void {
    if (this.has(id)) {
      return;
    }
    const next = [...this.ids()];
    next.splice(Math.max(0, Math.min(index, next.length)), 0, id);
    this.save(next);
  }

  indexOf(id: string): number {
    return this.ids().indexOf(id);
  }

  private latest(): readonly string[] {
    return latestList(STORAGE_KEY, isId, this.ids());
  }

  private save(ids: readonly string[]): void {
    this.ids.set(ids);
    writeList(STORAGE_KEY, ids);
  }
}
