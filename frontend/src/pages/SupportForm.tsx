import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const MERCHANT_STORAGE_KEY = 'selected_merchant_id';
const DEFAULT_MERCHANT_ID = 'a0000000-0000-0000-0000-000000000001';

export default function SupportForm() {
  const [searchParams] = useSearchParams();
  const paymentIdFromQuery = searchParams.get('payment_id') || '';
  const merchantId = sessionStorage.getItem(MERCHANT_STORAGE_KEY) || DEFAULT_MERCHANT_ID;

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [paymentId, setPaymentId] = useState(paymentIdFromQuery);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant_id: merchantId,
          payment_id: paymentId.trim() || null,
          subject: subject.trim() || null,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        setSubject('');
        setMessage('');
        setPaymentId('');
      } else {
        setError(data.error || 'Failed to submit');
      }
    } catch {
      setError('Failed to submit support request');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p className="text-green-600 font-medium">Support request submitted. We'll get back to you.</p>
          <Link to="/merchant" className="mt-4 inline-block text-indigo-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/merchant" className="text-indigo-600 hover:underline">
          Back
        </Link>
        <h2 className="text-2xl font-semibold">Support</h2>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-sm text-gray-600 mb-4">Report an issue. Optionally attach a payment ID for faster resolution.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Brief description"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment ID (optional)</label>
            <input
              type="text"
              value={paymentId}
              onChange={(e) => setPaymentId(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="e.g. payment UUID"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 min-h-[120px]"
              placeholder="Describe your issue..."
              required
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={submitting || !message.trim()}
            className="w-full py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
