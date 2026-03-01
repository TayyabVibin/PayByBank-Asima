import { ReactNode, useState } from 'react';

const STORAGE_KEY = 'admin_authenticated';

function isAuthenticated(): boolean {
  return sessionStorage.getItem(STORAGE_KEY) === 'true';
}

export function checkAdminAuth(): boolean {
  return isAuthenticated();
}

interface AdminGateProps {
  children: ReactNode;
}

export default function AdminGate({ children }: AdminGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [authenticated, setAuthenticated] = useState(isAuthenticated());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPin = import.meta.env.VITE_ADMIN_PIN || '1234';
    if (pin === expectedPin) {
      sessionStorage.setItem(STORAGE_KEY, 'true');
      setAuthenticated(true);
      setError('');
    } else {
      setError('Invalid PIN');
    }
  };

  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div className="max-w-sm mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Admin Access</h2>
      <p className="text-gray-600 text-sm mb-4">Enter PIN to access the admin panel.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="PIN"
          className="w-full border rounded-lg px-3 py-2"
          autoFocus
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          className="w-full py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Enter
        </button>
      </form>
    </div>
  );
}
