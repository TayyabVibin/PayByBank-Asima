import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

interface Payment {
  id: string;
  creditor_name: string;
  amount: number;
  merchant_reference: string;
  status: string;
  redirect_to?: string;
  google_review_url?: string;
  whatsapp_enabled?: boolean;
  email_receipt_enabled?: boolean;
  account_number?: string;
  sort_code?: string;
}

export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isReturn = searchParams.get('return') === '1';

  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const poll = isReturn;
    fetch(`/api/payments/${id}${poll ? '?poll=true' : ''}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Not found'))))
      .then(setPayment)
      .catch(() => setError('Payment not found'))
      .finally(() => setLoading(false));
  }, [id, isReturn]);

  useEffect(() => {
    if (!isReturn || !payment || !id) return;
    const terminal = ['settled', 'failed', 'cancelled'].includes(payment.status);
    if (terminal) return;

    const interval = setInterval(() => {
      fetch(`/api/payments/${id}?poll=true`)
        .then((r) => r.json())
        .then(setPayment);
    }, 2000);
    return () => clearInterval(interval);
  }, [isReturn, payment?.status, id]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <p className="text-red-600 mb-4">{error || 'Payment not found'}</p>
        <p className="text-gray-600 text-sm mb-4">
          This link may be invalid or expired. Create a payment from the Merchant Dashboard to get a valid payment link.
        </p>
        <Link to="/merchant" className="text-indigo-600 hover:underline">
          Go to Merchant Dashboard
        </Link>
      </div>
    );
  }

  const terminal = ['settled', 'failed', 'cancelled'].includes(payment.status);

  if (isReturn && !terminal) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="animate-spin w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Processing payment</h2>
        <p className="text-gray-600">Please wait while we confirm your payment...</p>
      </div>
    );
  }

  if (payment.status === 'settled') {
    const receiptUrl = `${window.location.origin}/receipt/${payment.id}`;
    const summary = `I paid £${(payment.amount / 100).toFixed(2)} to ${payment.creditor_name}. Receipt: ${receiptUrl}`;
    const whatsappText = encodeURIComponent(summary);
    const emailSubject = encodeURIComponent(`Payment receipt - ${payment.merchant_reference}`);
    const emailBody = encodeURIComponent(summary);
    const showWhatsApp = payment.whatsapp_enabled !== false;
    const showEmail = payment.email_receipt_enabled !== false;
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-green-600">✓</span>
          </div>
          <h2 className="text-xl font-semibold text-green-800">Payment successful</h2>
        </div>
        <div className="space-y-2 mb-6">
          <p className="flex justify-between">
            <span className="text-gray-600">Amount</span>
            <span className="font-medium">£{(payment.amount / 100).toFixed(2)}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-gray-600">Merchant</span>
            <span>{payment.creditor_name}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-gray-600">Reference</span>
            <span>{payment.merchant_reference}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {showWhatsApp && (
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[120px] py-2 px-4 bg-green-600 text-white rounded-lg text-center hover:bg-green-700"
            >
              Share via WhatsApp
            </a>
          )}
          {showEmail && (
            <a
              href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
              className="flex-1 min-w-[120px] py-2 px-4 border border-gray-300 rounded-lg text-center hover:bg-gray-50"
            >
              Email receipt
            </a>
          )}
          <a
            href={payment.google_review_url || 'https://www.google.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[120px] py-2 px-4 border border-gray-300 rounded-lg text-center hover:bg-gray-50"
          >
            Leave a review
          </a>
        </div>
      </div>
    );
  }

  if (payment.status === 'failed' || payment.status === 'cancelled') {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl text-red-600">✕</span>
        </div>
        <h2 className="text-xl font-semibold text-red-800 mb-2">
          Payment {payment.status === 'cancelled' ? 'cancelled' : 'failed'}
        </h2>
        <p className="text-gray-600 mb-4">Please try again or contact support.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Pay {payment.creditor_name}</h2>
      <p className="text-2xl font-bold mb-2">£{(payment.amount / 100).toFixed(2)}</p>
      <p className="text-gray-600 mb-6">Reference: {payment.merchant_reference}</p>
      <a
        href={`/pay/${payment.id}/select-bank`}
        className="block w-full py-3 px-4 bg-indigo-600 text-white text-center rounded-lg hover:bg-indigo-700 font-medium mb-4"
      >
        Pay via Bank
      </a>

      <div className="mt-6 pt-6 border-t">
        <p className="text-sm font-medium text-gray-700 mb-2">Or pay by manual bank transfer</p>
        <p className="text-sm text-gray-600 mb-2">
          If Open Banking is unavailable, transfer directly to:
        </p>
        <div className="text-sm bg-gray-50 p-3 rounded-lg space-y-1">
          <p><span className="text-gray-600">Pay to:</span> {payment.creditor_name}</p>
          <p><span className="text-gray-600">Sort code:</span> {payment.sort_code ? `${payment.sort_code.slice(0, 2)}-${payment.sort_code.slice(2, 4)}-${payment.sort_code.slice(4, 6)}` : '—'}</p>
          <p><span className="text-gray-600">Account:</span> {payment.account_number || '—'}</p>
          <p><span className="text-gray-600">Reference:</span> {payment.merchant_reference}</p>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          The merchant will confirm receipt once the transfer is received.
        </p>
      </div>
    </div>
  );
}
