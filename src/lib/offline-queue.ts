export interface OfflineSalePayload {
  clientOfflineId: string;
  createdAt: string;
  items: {
    productId: string;
    name: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
    costPrice: number;
    discount: number;
    total: number;
  }[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: 'CASH' | 'CARD' | 'CREDIT' | 'COD' | 'BANK';
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  notes?: string;
}

const STORAGE_KEY = 'kpos_offline_sales_queue_v1';

export function getOfflineQueue(): OfflineSalePayload[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineSale(sale: OfflineSalePayload): OfflineSalePayload[] {
  const queue = getOfflineQueue();
  const updated = [...queue, sale];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function clearOfflineQueue(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export async function syncOfflineQueue(): Promise<{ synced: number; remaining: number }> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { synced: 0, remaining: 0 };

  try {
    const res = await fetch('/api/sales/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sales: queue }),
    });
    if (!res.ok) {
      return { synced: 0, remaining: queue.length };
    }
    const data = await res.json();
    clearOfflineQueue();
    return { synced: data.synced ?? queue.length, remaining: 0 };
  } catch {
    return { synced: 0, remaining: queue.length };
  }
}
