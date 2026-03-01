import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const DEFAULT_MERCHANT_ID = 'a0000000-0000-0000-0000-000000000001';

export default function HomePage() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayAsCustomer = async () => {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant_id: DEFAULT_MERCHANT_ID,
          amount: 100,
          merchant_reference: `DEMO-${Date.now()}`,
          creditor: {
            name: 'Demo Merchant',
            account_number: '12345678',
            sort_code: '123456',
          },
        }),
      });
      const data = await res.json();
      if (data.id) {
        navigate(`/pay/${data.id}`);
      } else {
        setError(data.error || 'Failed to create payment');
      }
    } catch {
      setError('Failed to create demo payment');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="text-center py-16">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">
        Pay by Bank POC
      </h1>
      <p className="text-gray-600 mb-8 max-w-xl mx-auto">
        Pay-by-Bank QR Code Payments Web MVP — Asima Open Banking integration.
        POC demonstrating payment flow, webhooks, merchant dashboard, and admin.
      </p>
      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}
      <div className="flex gap-4 justify-center flex-wrap">
        <button
          onClick={handlePayAsCustomer}
          disabled={creating}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {creating ? 'Creating...' : 'Pay as Customer'}
        </button>
        <Link
          to="/merchant"
          className="px-6 py-3 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50"
        >
          Merchant Dashboard
        </Link>
        <Link
          to="/admin"
          className="px-6 py-3 border border-gray-600 text-gray-600 rounded-lg hover:bg-gray-50"
        >
          Admin Panel
        </Link>
      </div>
    </div>
  );
}
