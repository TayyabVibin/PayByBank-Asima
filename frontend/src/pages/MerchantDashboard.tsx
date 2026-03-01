import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';

const MERCHANT_STORAGE_KEY = 'selected_merchant_id';
const DEFAULT_MERCHANT_ID = 'a0000000-0000-0000-0000-000000000001';

interface Merchant {
  id: string;
  business_name: string;
  account_number: string;
  sort_code: string;
  status: string;
}

interface Payment {
  id: string;
  merchant_reference: string;
  amount: number;
  status: string;
  created_at: string;
  redirect_to?: string;
}

export default function MerchantDashboard() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [merchantId, setMerchantId] = useState<string>(() => {
    return sessionStorage.getItem(MERCHANT_STORAGE_KEY) || DEFAULT_MERCHANT_ID;
  });
  const [tab, setTab] = useState<'generate' | 'transactions' | 'history'>('generate');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/merchants')
      .then((r) => r.json())
      .then((data: Merchant[]) => {
        setMerchants(data.filter((m) => m.status === 'approved'));
        if (data.length > 0 && !sessionStorage.getItem(MERCHANT_STORAGE_KEY)) {
          const firstApproved = data.find((m) => m.status === 'approved');
          if (firstApproved) setMerchantId(firstApproved.id);
        }
      })
      .catch(() => setMerchants([]));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(MERCHANT_STORAGE_KEY, merchantId);
  }, [merchantId]);

  const selectedMerchant = merchants.find((m) => m.id === merchantId) || {
    id: merchantId,
    business_name: 'Demo Merchant',
    account_number: '12345678',
    sort_code: '123456',
  };

  useEffect(() => {
    if (tab === 'transactions' || tab === 'history') {
      fetch(`/api/merchants/${merchantId}/payments?limit=20`)
        .then((r) => r.json())
        .then(setPayments)
        .catch(() => setPayments([]));
    }
  }, [tab, merchantId]);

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
          merchant_id: merchantId,
          amount: amt,
          merchant_reference: reference,
          description: description.trim() || undefined,
          creditor: {
            name: selectedMerchant.business_name,
            account_number: selectedMerchant.account_number,
            sort_code: selectedMerchant.sort_code,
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
  const qrCanvasRef = useRef<HTMLDivElement>(null);

  const downloadQR = () => {
    const canvas = qrCanvasRef.current?.querySelector('canvas');
    if (!canvas || !payUrl) return;
    const link = document.createElement('a');
    link.download = `payment-qr-${createdPayment?.merchant_reference || 'payment'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const shareText = `Pay £${createdPayment ? (createdPayment.amount / 100).toFixed(2) : '0.00'} - ${payUrl}`;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Merchant Dashboard</h2>
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600">Merchant:</label>
          <select
            value={merchantId}
            onChange={(e) => setMerchantId(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            {merchants.length > 0 ? (
              merchants.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.business_name}
                </option>
              ))
            ) : (
              <option value={merchantId}>{selectedMerchant.business_name}</option>
            )}
          </select>
          <Link to="/merchant/settings" className="text-sm text-indigo-600 hover:underline">
            Settings
          </Link>
          <Link to="/merchant/receipts" className="text-sm text-indigo-600 hover:underline">
            Receipts
          </Link>
          <Link to="/merchant/support" className="text-sm text-indigo-600 hover:underline">
            Support
          </Link>
        </div>
      </div>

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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="e.g. Order #123"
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
                <div className="relative">
                  <QRCodeSVG value={payUrl} size={128} />
                  <div ref={qrCanvasRef} className="absolute -left-[9999px] top-0">
                    <QRCodeCanvas value={payUrl} size={256} />
                  </div>
                </div>
                <div className="flex-1">
                  <a
                    href={payUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 break-all hover:underline"
                  >
                    {payUrl}
                  </a>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button
                      onClick={() => navigator.clipboard.writeText(payUrl)}
                      className="text-sm text-gray-600 hover:text-indigo-600"
                    >
                      Copy link
                    </button>
                    <button
                      onClick={downloadQR}
                      className="text-sm text-gray-600 hover:text-indigo-600"
                    >
                      Download QR
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-600 hover:text-indigo-600"
                    >
                      Share via WhatsApp
                    </a>
                    <a
                      href={`mailto:?subject=${encodeURIComponent('Payment link')}&body=${encodeURIComponent(shareText)}`}
                      className="text-sm text-gray-600 hover:text-indigo-600"
                    >
                      Share via Email
                    </a>
                  </div>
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
            href={`/api/merchants/${merchantId}/payments/export`}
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
