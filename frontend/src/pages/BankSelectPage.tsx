import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface Bank {
  bank_name: string;
  display_name: string;
  logo?: string;
}

interface BanksResponse {
  data?: Bank[];
}

export default function BankSelectPage() {
  const { id } = useParams<{ id: string }>();
  const [banks, setBanks] = useState<Bank[]>([]);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/payments/${id}`).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch('/api/banks').then((r) => (r.ok ? r.json() : Promise.reject())),
    ])
      .then(([payment, banksRes]: [Record<string, unknown>, BanksResponse]) => {
        setRedirectTo((payment.redirect_to as string) || null);
        const data = banksRes.data || (banksRes as unknown as { data?: Bank[] }).data;
        setBanks(Array.isArray(data) ? data : []);
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error || !redirectTo) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <p className="text-red-600">{error || 'Payment not found'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Select your bank</h2>
      <p className="text-gray-600 mb-6 text-sm">
        Choose your bank to complete the payment via Open Banking.
      </p>
      <div className="space-y-2">
        {banks.map((bank) => (
          <a
            key={bank.bank_name}
            href={redirectTo}
            className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 hover:border-indigo-300 transition-colors"
          >
            {bank.logo && (
              <img src={bank.logo} alt="" className="w-10 h-10 object-contain" />
            )}
            <span className="font-medium">{bank.display_name || bank.bank_name}</span>
          </a>
        ))}
      </div>
      {banks.length === 0 && (
        <a
          href={redirectTo}
          className="block w-full py-3 px-4 bg-indigo-600 text-white text-center rounded-lg hover:bg-indigo-700 font-medium"
        >
          Continue to bank
        </a>
      )}
    </div>
  );
}
