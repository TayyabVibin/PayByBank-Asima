import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-indigo-600">
            PayByBank POC
          </Link>
          <div className="flex gap-4">
            <Link to="/pay/demo" className="text-gray-600 hover:text-indigo-600">
              Pay
            </Link>
            <Link to="/merchant" className="text-gray-600 hover:text-indigo-600">
              Merchant
            </Link>
            <Link to="/admin" className="text-gray-600 hover:text-indigo-600">
              Admin
            </Link>
            <Link to="/admin/transactions" className="text-gray-600 hover:text-indigo-600">
              Transactions
            </Link>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
