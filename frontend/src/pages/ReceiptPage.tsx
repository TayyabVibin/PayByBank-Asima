import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface Payment {
  id: string;
  creditor_name: string;
  amount: number;
  merchant_reference: string;
  status: string;
  asima_payment_id: string;
  created_at: string;
  google_review_url?: string;
  whatsapp_enabled?: boolean;
  email_receipt_enabled?: boolean;
}

export default function ReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/payments/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setPayment)
      .catch(() => setPayment(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <p className="text-red-600">Receipt not found</p>
      </div>
    );
  }

  const receiptUrl = `${window.location.origin}/receipt/${payment.id}`;
  const summary = `I paid £${(payment.amount / 100).toFixed(2)} to ${payment.creditor_name}. Receipt: ${receiptUrl}`;
  const whatsappText = encodeURIComponent(summary);
  const emailSubject = encodeURIComponent(`Payment receipt - ${payment.merchant_reference}`);
  const emailBody = encodeURIComponent(summary);
  const showWhatsApp = payment.status === 'settled' && payment.whatsapp_enabled !== false;
  const showEmail = payment.status === 'settled' && payment.email_receipt_enabled !== false;

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-6">Payment Receipt</h2>
      <div className="space-y-2 mb-6">
        <p className="flex justify-between">
          <span className="text-gray-600">Status</span>
          <span className={payment.status === 'settled' ? 'text-green-600 font-medium' : ''}>
            {payment.status}
          </span>
        </p>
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
        <p className="flex justify-between text-sm">
          <span className="text-gray-600">Transaction ID</span>
          <span className="font-mono">{payment.asima_payment_id}</span>
        </p>
      </div>
      {payment.status === 'settled' && (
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
      )}
    </div>
  );
}
