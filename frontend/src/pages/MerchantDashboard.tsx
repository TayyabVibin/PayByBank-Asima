import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const DEFAULT_MERCHANT_ID = 'a0000000-0000-0000-0000-000000000001';

interface Payment {
  id: string;
  merchant_reference: string;
  amount: number;
  status: string;
  created_at: string;
  redirect_to?: string;
}

export default function MerchantDashboard() {
  const [tab, setTab] = useState<'generate' | 'transactions' | 'history'>('generate');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tab === 'transactions' || tab === 'history') {
      fetch(`/api/merchants/${DEFAULT_MERCHANT_ID}/payments?limit=20`)
        .then((r) => r.json())
        .then(setPayments)
        .catch(() => setPayments([]));
    }
  }, [tab]);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(parseFloat(amount) * 100);
    if (!amt || !reference) return;
    setLoading(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant_id: DEFAULT_MERCHANT_ID,
          amount: amt,
          merchant_reference: reference,
          creditor: {
            name: 'Demo Merchant',
            account_number: '12345678',
            sort_code: '123456',
          },
        }),
      });
      const data = await res.json();
      setCreatedPayment(data);
    } catch {
      setCreatedPayment(null);
    } finally {
      setLoading(false);
    }
  };

  const todayTotal = payments
    .filter((p) => p.created_at?.startsWith(new Date().toISOString().slice(0, 10)))
    .filter((p) => p.status === 'settled')
    .reduce((s, p) => s + p.amount, 0);

  const monthTotal = payments
    .filter((p) => {
      const d = p.created_at?.slice(0, 7);
      return d === new Date().toISOString().slice(0, 7);
    })
    .filter((p) => p.status === 'settled')
    .reduce((s, p) => s + p.amount, 0);

  const payUrl = createdPayment
    ? `${window.location.origin}/pay/${createdPayment.id}`
    : '';

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Merchant Dashboard</h2>

      <div className="flex gap-2 mb-6">
        {(['generate', 'transactions', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg ${
              tab === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            {t === 'generate' ? 'Generate Payment' : t === 'transactions' ? 'Transactions' : 'Payment Links'}
          </button>
        ))}
      </div>

      {tab === 'generate' && (
        <div className="bg-white rounded-lg shadow p-6">
          <form onSubmit={handleCreatePayment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (£)</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="e.g. ORDER-001"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Generate QR & Link'}
            </button>
          </form>

          {createdPayment && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-gray-600 mb-2">Payment created. Share this link or QR:</p>
              <div className="flex gap-4 items-start">
                <QRCodeSVG value={payUrl} size={128} />
                <div className="flex-1">
                  <a
                    href={payUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 break-all hover:underline"
                  >
                    {payUrl}
                  </a>
                  <button
                    onClick={() => navigator.clipboard.writeText(payUrl)}
                    className="block mt-2 text-sm text-gray-600 hover:text-indigo-600"
                  >
                    Copy link
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'transactions' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Today</p>
              <p className="text-xl font-semibold">£{(todayTotal / 100).toFixed(2)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">This month</p>
              <p className="text-xl font-semibold">£{(monthTotal / 100).toFixed(2)}</p>
            </div>
          </div>
          <a
            href={`/api/merchants/${DEFAULT_MERCHANT_ID}/payments/export`}
            className="inline-block mb-4 text-indigo-600 hover:underline"
          >
            Export CSV
          </a>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Reference</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b">
                    <td className="py-2">{p.merchant_reference}</td>
                    <td className="py-2">£{(p.amount / 100).toFixed(2)}</td>
                    <td className="py-2">
                      <span
                        className={
                          p.status === 'settled'
                            ? 'text-green-600'
                            : p.status === 'failed'
                              ? 'text-red-600'
                              : ''
                        }
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-2">{p.created_at?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="space-y-3">
            {payments.map((p) => {
              const statusLabel =
                p.status === 'settled' ? 'Paid' : p.status === 'failed' || p.status === 'cancelled' ? 'Expired' : 'Unpaid';
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{p.merchant_reference}</p>
                    <p className="text-sm text-gray-600">
                      £{(p.amount / 100).toFixed(2)} · {statusLabel}
                    </p>
                  </div>
                  <a
                    href={`/pay/${p.id}`}
                    className="text-indigo-600 text-sm hover:underline"
                  >
                    Open
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
