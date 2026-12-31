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
