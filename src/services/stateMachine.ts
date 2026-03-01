/**
 * Payment state machine - validates transitions per Asima flow.
 * created → pending → authorised → settled | failed | cancelled
 */

export type PaymentStatus =
  | 'created'
  | 'pending'
  | 'authorised'
  | 'settled'
  | 'failed'
  | 'cancelled';

const TERMINAL_STATUSES: PaymentStatus[] = ['settled', 'failed', 'cancelled'];

const VALID_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  created: ['pending', 'settled', 'failed', 'cancelled'],
  pending: ['authorised', 'settled', 'failed', 'cancelled'],
  authorised: ['settled', 'failed', 'cancelled'],
  settled: [],
  failed: [],
  cancelled: [],
};

export function isValidTransition(
  from: PaymentStatus,
  to: PaymentStatus
): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isTerminal(status: PaymentStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

export function normalizeAsimaStatus(asimaStatus: string): PaymentStatus {
  const map: Record<string, PaymentStatus> = {
    Created: 'created',
    Pending: 'pending',
    Authorised: 'authorised',
    Settled: 'settled',
    Failed: 'failed',
    Cancelled: 'cancelled',
  };
  return map[asimaStatus] ?? 'created';
}
