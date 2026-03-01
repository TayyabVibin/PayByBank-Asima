import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const MERCHANT_STORAGE_KEY = 'selected_merchant_id';
const DEFAULT_MERCHANT_ID = 'a0000000-0000-0000-0000-000000000001';

interface Payment {
  id: string;
  merchant_reference: string;
  amount: number;
  status: string;
  created_at: string;
}

export default function MerchantReceipts() {
  const merchantId = sessionStorage.getItem(MERCHANT_STORAGE_KEY) || DEFAULT_MERCHANT_ID;
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/merchants/${merchantId}/payments?status=settled&limit=50`)
      .then((r) => r.json())
      .then(setPayments)
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, [merchantId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/merchant" className="text-indigo-600 hover:underline">
          Back
        </Link>
        <h2 className="text-2xl font-semibold">Receipts</h2>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3">Reference</th>
              <th className="text-left px-4 py-3">Amount</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-3">{p.merchant_reference}</td>
                <td className="px-4 py-3">£{(p.amount / 100).toFixed(2)}</td>
                <td className="px-4 py-3">{p.created_at?.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <Link to={`/receipt/${p.id}`} className="text-indigo-600 hover:underline">
                    View receipt
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && (
          <p className="p-6 text-center text-gray-500">No settled payments yet.</p>
        )}
      </div>
    </div>
  );
}
