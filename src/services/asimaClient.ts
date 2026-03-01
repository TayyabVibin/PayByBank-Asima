/**
 * HTTP client for Asima Mock API.
 * Implementation pending.
 */

const ASIMA_URL = process.env.ASIMA_API_URL || 'http://localhost:4000';

export async function createAsimaPayment(_payload: unknown) {
  const url = `${ASIMA_URL}/v1/payments`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.ASIMA_API_TOKEN || 'mock-token'}`,
    },
    body: JSON.stringify(_payload),
  });
  if (!res.ok) throw new Error(`Asima API error: ${res.status}`);
  return res.json();
}

export async function getAsimaPaymentStatus(_asimaPaymentId: string) {
  const url = `${ASIMA_URL}/v1/payments/${_asimaPaymentId}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.ASIMA_API_TOKEN || 'mock-token'}`,
    },
  });
  if (!res.ok) throw new Error(`Asima API error: ${res.status}`);
  return res.json();
}

export async function getAsimaBanks() {
  const url = `${ASIMA_URL}/v1/banks?type=pis`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.ASIMA_API_TOKEN || 'mock-token'}`,
    },
  });
  if (!res.ok) throw new Error(`Asima API error: ${res.status}`);
  return res.json();
}
