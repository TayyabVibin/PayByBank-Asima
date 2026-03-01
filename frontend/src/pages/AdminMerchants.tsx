import { useState, useEffect } from 'react';

interface Merchant {
  id: string;
  business_name: string;
  account_number: string;
  sort_code: string;
  status: string;
  active?: boolean;
  created_at: string;
}

export default function AdminMerchants() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ business_name: '', account_number: '', sort_code: '', google_review_url: '' });
  const [creating, setCreating] = useState(false);

  const fetchMerchants = () => {
    fetch('/api/admin/merchants')
      .then((r) => r.json())
      .then(setMerchants)
      .catch(() => setMerchants([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMerchants();
  }, []);

  const handleCreateMerchant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.business_name || !createForm.account_number || !createForm.sort_code) return;
    setCreating(true);
    try {
      const res = await fetch('/api/admin/merchants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: createForm.business_name,
          account_number: createForm.account_number,
          sort_code: createForm.sort_code,
          google_review_url: createForm.google_review_url || undefined,
        }),
      });
      if (res.ok) {
        setCreateForm({ business_name: '', account_number: '', sort_code: '', google_review_url: '' });
        setShowCreate(false);
        fetchMerchants();
      }
    } finally {
      setCreating(false);
    }
  };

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

  const toggleActive = async (id: string, active: boolean) => {
    await fetch(`/api/admin/merchants/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active }),
    });
    setMerchants((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active } : m))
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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Merchant Approval Queue</h2>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          {showCreate ? 'Cancel' : 'Create Merchant'}
        </button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-medium mb-4">Create new merchant</h3>
          <form onSubmit={handleCreateMerchant} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business name</label>
              <input
                type="text"
                value={createForm.business_name}
                onChange={(e) => setCreateForm((f) => ({ ...f, business_name: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account number</label>
              <input
                type="text"
                value={createForm.account_number}
                onChange={(e) => setCreateForm((f) => ({ ...f, account_number: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sort code</label>
              <input
                type="text"
                value={createForm.sort_code}
                onChange={(e) => setCreateForm((f) => ({ ...f, sort_code: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Google review URL (optional)</label>
              <input
                type="url"
                value={createForm.google_review_url}
                onChange={(e) => setCreateForm((f) => ({ ...f, google_review_url: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="https://..."
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
          </form>
        </div>
      )}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3">Business</th>
              <th className="text-left px-4 py-3">Account</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Active</th>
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
                  {m.status === 'approved' && (
                    <button
                      onClick={() => toggleActive(m.id, !(m.active !== false))}
                      className={`text-sm px-2 py-1 rounded ${m.active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                    >
                      {m.active !== false ? 'Active' : 'Suspended'}
                    </button>
                  )}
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
