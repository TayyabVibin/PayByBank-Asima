import { useState, useEffect, useCallback } from 'react';

interface Transaction {
  id: string;
  merchant_reference: string;
  amount: number;
  status: string;
  merchant_name: string;
  created_at: string;
}

interface PaymentDetail {
  id: string;
  asima_payment_id: string;
  merchant_reference: string;
  amount: number;
  status: string;
  creditor_name: string;
  merchant_name: string;
  created_at: string;
  updated_at: string;
  status_history?: { from_status: string | null; to_status: string; source: string; created_at: string }[];
}

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [detailPayment, setDetailPayment] = useState<PaymentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchTransactions = useCallback(() => {
    const params = new URLSearchParams();
    if (filter) params.set('status', filter);
    if (search) params.set('search', search);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    fetch(`/api/admin/transactions?${params}`)
      .then((r) => r.json())
      .then(setTransactions)
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, [filter, search, from, to]);

  useEffect(() => {
    setLoading(true);
    fetchTransactions();
  }, [fetchTransactions]);

  const markReceived = async (id: string) => {
    await fetch(`/api/admin/payments/${id}/mark-received`, { method: 'PATCH' });
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'settled' } : t))
    );
    if (detailPayment?.id === id) {
      setDetailPayment((p) => (p ? { ...p, status: 'settled' } : null));
    }
  };

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setDetailPayment(null);
    try {
      const res = await fetch(`/api/admin/payments/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDetailPayment(data);
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const exportUrl = () => {
    const params = new URLSearchParams();
    if (filter) params.set('status', filter);
    if (search) params.set('search', search);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return `/api/admin/transactions/export?${params}`;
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
      <div className="mb-4 flex flex-wrap gap-3 items-center">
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
        <input
          type="text"
          placeholder="Search reference"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <a
          href={exportUrl()}
          className="text-indigo-600 hover:underline"
        >
          Export CSV
        </a>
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
              <tr key={t.id} className="border-t hover:bg-gray-50">
                <td
                  className="px-4 py-3 cursor-pointer text-indigo-600 hover:underline"
                  onClick={() => openDetail(t.id)}
                >
                  {t.merchant_reference}
                </td>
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
                  <button
                    onClick={() => openDetail(t.id)}
                    className="text-indigo-600 hover:underline text-sm mr-2"
                  >
                    View
                  </button>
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

      {detailLoading && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="animate-spin w-10 h-10 border-2 border-white border-t-transparent rounded-full" />
        </div>
      )}

      {detailPayment && !detailLoading && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setDetailPayment(null)}>
          <div
            className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Payment Detail</h3>
              <button onClick={() => setDetailPayment(null)} className="text-gray-500 hover:text-gray-700">×</button>
            </div>
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">ID</dt><dd className="font-mono">{detailPayment.id}</dd></div>
              <div><dt className="text-gray-500">Asima Payment ID</dt><dd className="font-mono">{detailPayment.asima_payment_id}</dd></div>
              <div><dt className="text-gray-500">Reference</dt><dd>{detailPayment.merchant_reference}</dd></div>
              <div><dt className="text-gray-500">Amount</dt><dd>£{(detailPayment.amount / 100).toFixed(2)}</dd></div>
              <div><dt className="text-gray-500">Status</dt><dd>{detailPayment.status}</dd></div>
              <div><dt className="text-gray-500">Creditor</dt><dd>{detailPayment.creditor_name}</dd></div>
              <div><dt className="text-gray-500">Merchant</dt><dd>{detailPayment.merchant_name || '-'}</dd></div>
              <div><dt className="text-gray-500">Created</dt><dd>{detailPayment.created_at}</dd></div>
              <div><dt className="text-gray-500">Updated</dt><dd>{detailPayment.updated_at}</dd></div>
            </dl>
            {detailPayment.status_history && detailPayment.status_history.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-medium mb-2">Status History</h4>
                <ul className="space-y-1 text-sm">
                  {detailPayment.status_history.map((h, i) => (
                    <li key={i}>
                      {h.from_status || '—'} → {h.to_status} ({h.source}) at {h.created_at?.slice(0, 19)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {detailPayment.status !== 'settled' && (
              <button
                onClick={() => markReceived(detailPayment.id)}
                className="mt-4 w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Mark received
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
