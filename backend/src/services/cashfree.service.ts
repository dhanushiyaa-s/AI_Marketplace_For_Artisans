import { config } from '../config/index.js';

const API_BASE = config.cashfree.env === 'production'
  ? 'https://api.cashfree.com/pg'
  : 'https://sandbox.cashfree.com/pg';
const API_VERSION = '2025-01-01';

const cashfreeHeaders = () => ({
  'Content-Type': 'application/json',
  Accept: 'application/json',
  'x-api-version': API_VERSION,
  'x-client-id': config.cashfree.clientId,
  'x-client-secret': config.cashfree.clientSecret,
});

const assertConfigured = () => {
  if (!config.cashfree.clientId || !config.cashfree.clientSecret) {
    throw new Error('Cashfree is not configured. Set CASHFREE_CLIENT_ID and CASHFREE_CLIENT_SECRET.');
  }
};

async function cashfreeRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  assertConfigured();
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { ...cashfreeHeaders(), ...(init.headers || {}) },
  });
  const raw = await response.text();
  let data: any = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { /* handled below */ }
  if (!response.ok) {
    const message = data.message || data.type || `Cashfree API returned HTTP ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export interface CashfreeOrderResponse {
  cf_order_id: string | number;
  order_id: string;
  order_status: string;
  payment_session_id: string;
  order_amount: number;
  order_currency: string;
}

export interface CashfreePayment {
  cf_payment_id: string | number;
  payment_status: string;
  payment_message?: string;\n  order_id?: string;\n  payment_amount?: number;
}

export const createCashfreeOrder = async (input: {
  orderId: string;
  amount: number;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  returnUrl: string;
}): Promise<CashfreeOrderResponse> => {
  const phone = (input.customerPhone || '').replace(/\D/g, '').slice(-10) || '9999999999';
  return cashfreeRequest<CashfreeOrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify({
      order_id: input.orderId,
      order_amount: Number(input.amount.toFixed(2)),
      order_currency: 'INR',
      customer_details: {
        customer_id: input.customerId,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        customer_phone: phone,
      },
      order_meta: { return_url: input.returnUrl },
      order_note: 'KalaKrit artisan marketplace order',
    }),
  });
};

export const getCashfreePayments = async (cashfreeOrderId: string): Promise<CashfreePayment[]> =>
  cashfreeRequest<CashfreePayment[]>(`/orders/${encodeURIComponent(cashfreeOrderId)}/payments`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
