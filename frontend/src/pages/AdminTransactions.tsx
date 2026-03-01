import { useState, useEffect } from 'react';

interface Transaction {
  id: string;
  merchant_reference: string;
  amount: number;
  status: string;
  merchant_name: string;
  created_at: string;
}

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const url = filter ? `/api/admin/transactions?status=${filter}` : '/api/admin/transactions';
    fetch(url)
      .then((r) => r.json())
      .then(setTransactions)
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, [filter]);

  const markReceived = async (id: string) => {
    await fetch(`/api/admin/payments/${id}/mark-received`, { method: 'PATCH' });
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'settled' } : t))
    );
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Transactions Log</h2>
      <div className="mb-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">All statuses</option>
          <option value="created">Created</option>
          <option value="pending">Pending</option>
          <option value="settled">Settled</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3">Reference</th>
              <th className="text-left px-4 py-3">Merchant</th>
              <th className="text-left px-4 py-3">Amount</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-4 py-3">{t.merchant_reference}</td>
                <td className="px-4 py-3">{t.merchant_name || '-'}</td>
                <td className="px-4 py-3">£{(t.amount / 100).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      t.status === 'settled'
                        ? 'text-green-600'
                        : t.status === 'failed'
                          ? 'text-red-600'
                          : ''
                    }
                  >
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-3">{t.created_at?.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  {t.status !== 'settled' && (
                    <button
                      onClick={() => markReceived(t.id)}
                      className="text-indigo-600 hover:underline text-sm"
                    >
                      Mark received
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
