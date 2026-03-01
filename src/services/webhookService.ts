/**
 * Webhook service - signature verification, idempotency, processing.
 * Implementation pending.
 */

export function verifySignature(_payload: string, _signature: string): boolean {
  return false;
}

export async function processWebhook(_payload: unknown) {
  throw new Error('Not implemented');
}
