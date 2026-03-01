import { useParams } from 'react-router-dom';

export default function PayPage() {
  const { id } = useParams();

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Payment Page</h2>
      <p className="text-gray-600 mb-4">Payment ID: {id}</p>
      <p className="text-sm text-gray-500">Implementation pending.</p>
    </div>
  );
}
