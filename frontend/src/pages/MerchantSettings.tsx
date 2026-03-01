import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const MERCHANT_STORAGE_KEY = 'selected_merchant_id';
const DEFAULT_MERCHANT_ID = 'a0000000-0000-0000-0000-000000000001';

interface Merchant {
  id: string;
  business_name: string;
  google_review_url?: string;
  whatsapp_enabled?: boolean;
  email_receipt_enabled?: boolean;
}

export default function MerchantSettings() {
  const merchantId = sessionStorage.getItem(MERCHANT_STORAGE_KEY) || DEFAULT_MERCHANT_ID;
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [googleReviewUrl, setGoogleReviewUrl] = useState('');
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [emailReceiptEnabled, setEmailReceiptEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`/api/merchants/${merchantId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((m: Merchant) => {
        setMerchant(m);
        setGoogleReviewUrl(m.google_review_url || '');
        setWhatsappEnabled(m.whatsapp_enabled !== false);
        setEmailReceiptEnabled(m.email_receipt_enabled !== false);
      })
      .catch(() => setMerchant(null))
      .finally(() => setLoading(false));
  }, [merchantId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/merchants/${merchantId}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          google_review_url: googleReviewUrl || null,
          whatsapp_enabled: whatsappEnabled,
          email_receipt_enabled: emailReceiptEnabled,
        }),
      });
      if (res.ok) {
        setSaved(true);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <p className="text-red-600">Merchant not found</p>
        <Link to="/merchant" className="text-indigo-600 hover:underline mt-2 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/merchant" className="text-indigo-600 hover:underline">
          Back
        </Link>
        <h2 className="text-2xl font-semibold">Merchant Settings</h2>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-sm text-gray-600 mb-4">Configure receipt and review options for {merchant.business_name}.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Google review URL</label>
            <input
              type="url"
              value={googleReviewUrl}
              onChange={(e) => setGoogleReviewUrl(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="https://..."
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="whatsapp"
              checked={whatsappEnabled}
              onChange={(e) => setWhatsappEnabled(e.target.checked)}
            />
            <label htmlFor="whatsapp" className="text-sm">
              Show WhatsApp share on receipt
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="email"
              checked={emailReceiptEnabled}
              onChange={(e) => setEmailReceiptEnabled(e.target.checked)}
            />
            <label htmlFor="email" className="text-sm">
              Show email receipt option on receipt
            </label>
          </div>
          {saved && <p className="text-green-600 text-sm">Settings saved.</p>}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  );
}
