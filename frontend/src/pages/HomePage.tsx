import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="text-center py-16">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">
        Pay by Bank POC
      </h1>
      <p className="text-gray-600 mb-8 max-w-xl mx-auto">
        Pay-by-Bank QR Code Payments Web MVP — Asima Open Banking integration.
        POC demonstrating payment flow, webhooks, merchant dashboard, and admin.
      </p>
      <div className="flex gap-4 justify-center">
        <Link
          to="/pay/demo"
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Pay as Customer
        </Link>
        <Link
          to="/merchant"
          className="px-6 py-3 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50"
        >
          Merchant Dashboard
        </Link>
        <Link
          to="/admin"
          className="px-6 py-3 border border-gray-600 text-gray-600 rounded-lg hover:bg-gray-50"
        >
          Admin Panel
        </Link>
      </div>
    </div>
  );
}
