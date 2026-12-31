import { Injectable, computed, inject, signal } from '@angular/core';
import { CatalogStore } from '../services/catalog.store';
import { readList, writeList } from '../services/stored-list';
import { BagLine, MAX_QUANTITY, addLine, changeQuantity, isBagLine } from './bag.model';

const STORAGE_KEY = 'musa-online.bag.v1';

// The shopping bag, kept in this browser. Lines stay in the order they were
// added, and never ask for more units than Musa has.
@Injectable({ providedIn: 'root' })
export class BagService {
  private readonly catalog = inject(CatalogStore);
  private readonly state = signal<readonly BagLine[]>(readList(STORAGE_KEY, isBagLine));

  readonly lines = this.state.asReadonly();
  // Pieces in the bag, counting quantities (the header badge).
  readonly count = computed(() => this.state().reduce((sum, line) => sum + line.quantity, 0));

  add(id: string, quantity = 1): void {
    this.save(addLine(this.state(), id, this.stock(id), quantity));
  }

  setQuantity(index: number, quantity: number): void {
    const line = this.state()[index];
    if (line) {
      this.save(changeQuantity(this.state(), index, quantity, this.stock(line.id)));
    }
  }

  remove(index: number): void {
    this.save(this.state().filter((_, i) => i !== index));
  }

  // What was just ordered; the rest stays.
  removeAll(ids: readonly string[]): void {
    this.save(this.state().filter((line) => !ids.includes(line.id)));
  }

  // Puts a removed line back where it was (the page's "Undo").
  restore(line: BagLine, index: number): void {
    const next = [...this.state()];
    next.splice(Math.max(0, Math.min(index, next.length)), 0, line);
    this.save(next);
  }

  private stock(id: string): number {
    return this.catalog.find(id)?.stock ?? MAX_QUANTITY;
  }

  private save(lines: readonly BagLine[]): void {
    this.state.set(lines);
    writeList(STORAGE_KEY, lines);
  }
}
