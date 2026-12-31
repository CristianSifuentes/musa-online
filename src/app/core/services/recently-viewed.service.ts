import { Injectable, signal } from '@angular/core';
import { latestList, onListChange, readList, writeList } from '../utils/stored-list';

const STORAGE_KEY = 'musa-online.recent.v1';
const LIMIT = 12;
const isId = (value: unknown): value is string => typeof value === 'string';

// The product pages you opened, newest first ("Recently viewed", in the bag).
@Injectable({ providedIn: 'root' })
export class RecentlyViewedService {
  private readonly state = signal<readonly string[]>(readList(STORAGE_KEY, isId).slice(0, LIMIT));

  readonly ids = this.state.asReadonly();

  constructor() {
    onListChange(STORAGE_KEY, isId, (ids) => this.state.set(ids.slice(0, LIMIT)));
  }

  add(id: string): void {
    const seen = latestList(STORAGE_KEY, isId, this.state());
    const next = [id, ...seen.filter((other) => other !== id)].slice(0, LIMIT);
    this.state.set(next);
    writeList(STORAGE_KEY, next);
  }
}
