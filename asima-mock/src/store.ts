/**
 * In-memory store for mock Asima payments.
 * Implementation pending - webhook sender, auth simulation.
 */

export interface MockPayment {
  asima_payment_id: string;
  merchant_payment_reference: string;
  amount: number;
  currency: string;
  status: string;
  redirect_url: string;
  webhook_url?: string;
  creditor: { name: string; account_number: string; sort_code: string };
  debtor?: { name: string; account_number: string; sort_code: string };
  selected_aspsp?: string;
  redirect_to?: string;
  created_at: string;
  updated_at: string;
}

const payments = new Map<string, MockPayment>();

export function savePayment(payment: MockPayment) {
  payments.set(payment.asima_payment_id, payment);
}

export function getPayment(asimaPaymentId: string): MockPayment | undefined {
  return payments.get(asimaPaymentId);
}

export function updatePaymentStatus(
  asimaPaymentId: string,
  status: string
): MockPayment | undefined {
  const p = payments.get(asimaPaymentId);
  if (!p) return undefined;
  p.status = status;
  p.updated_at = new Date().toISOString();
  return p;
}
