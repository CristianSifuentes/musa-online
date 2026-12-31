import { CatalogItem } from '../catalog/catalog.model';

// One row of the shopping bag: a piece, some times.
export interface BagLine {
  readonly id: string;
  readonly quantity: number;
}

// Musa sells at most this many of a piece per order.
export const MAX_QUANTITY = 10;

// Never more than Musa sells, nor than it has left.
export function clampQuantity(quantity: number, stock = MAX_QUANTITY): number {
  return Math.max(1, Math.min(MAX_QUANTITY, stock, Math.round(quantity)));
}

// Adding a piece already in the bag raises its quantity.
export function addLine(lines: readonly BagLine[], id: string, stock: number, quantity = 1): BagLine[] {
  const existing = lines.find((line) => line.id === id);
  return existing
    ? lines.map((line) => (line === existing ? { id, quantity: clampQuantity(line.quantity + quantity, stock) } : line))
    : [...lines, { id, quantity: clampQuantity(quantity, stock) }];
}

export function changeQuantity(lines: readonly BagLine[], index: number, quantity: number, stock: number): BagLine[] {
  return lines.map((line, i) => (i === index ? { ...line, quantity: clampQuantity(quantity, stock) } : line));
}

export interface BagEntry {
  readonly line: BagLine;
  // Position in the bag, for edits.
  readonly index: number;
  readonly item: CatalogItem;
  readonly lineTotal: number;
}

export interface BagSummary {
  readonly available: readonly BagEntry[];
  // Sold out since they were added: shown apart and never bought.
  readonly unavailable: readonly BagEntry[];
  readonly count: number;
  // What Musa must charge: it is sent with the order, and if the price
  // changed meanwhile there is no order.
  readonly total: number;
}

// Everything the bag page shows, from one pure function. If fewer units are
// left than were asked for, the line shows what can be bought.
export function summarizeBag(lines: readonly BagLine[], find: (id: string) => CatalogItem | undefined): BagSummary {
  const entries = lines.flatMap((line, index) => {
    const item = find(line.id);
    if (!item) {
      return [];
    }
    const quantity = item.soldOut ? line.quantity : clampQuantity(line.quantity, item.stock);
    return [{ line: { ...line, quantity }, index, item, lineTotal: item.price * quantity }];
  });
  const available = entries.filter((entry) => !entry.item.soldOut);
  return {
    available,
    unavailable: entries.filter((entry) => entry.item.soldOut),
    count: available.reduce((sum, entry) => sum + entry.line.quantity, 0),
    total: available.reduce((sum, entry) => sum + entry.lineTotal, 0)
  };
}

export function isBagLine(value: unknown): value is BagLine {
  const line = value as Partial<BagLine> | null;
  return typeof line?.id === 'string' && Number.isInteger(line.quantity) && (line.quantity as number) >= 1;
}
