import { useState, useEffect } from 'react';

interface Merchant {
  id: string;
  business_name: string;
  account_number: string;
  sort_code: string;
  status: string;
  created_at: string;
}

export default function AdminMerchants() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/merchants')
      .then((r) => r.json())
      .then(setMerchants)
      .catch(() => setMerchants([]))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/merchants/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setMerchants((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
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
      <h2 className="text-2xl font-semibold mb-6">Merchant Approval Queue</h2>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3">Business</th>
              <th className="text-left px-4 py-3">Account</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {merchants.map((m) => (
              <tr key={m.id} className="border-t">
                <td className="px-4 py-3">{m.business_name}</td>
                <td className="px-4 py-3 font-mono text-sm">
                  {m.sort_code} {m.account_number}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      m.status === 'approved'
                        ? 'text-green-600'
                        : m.status === 'rejected'
                          ? 'text-red-600'
                          : 'text-amber-600'
                    }
                  >
                    {m.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {m.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(m.id, 'approved')}
                        className="text-green-600 hover:underline"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateStatus(m.id, 'rejected')}
                        className="text-red-600 hover:underline"
                      >
                        Reject
                      </button>
                    </div>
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
