import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PayPage from './pages/PayPage';
import BankSelectPage from './pages/BankSelectPage';
import ReceiptPage from './pages/ReceiptPage';
import MerchantDashboard from './pages/MerchantDashboard';
import AdminMerchants from './pages/AdminMerchants';
import AdminTransactions from './pages/AdminTransactions';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pay/:id" element={<PayPage />} />
        <Route path="/pay/:id/select-bank" element={<BankSelectPage />} />
        <Route path="/receipt/:id" element={<ReceiptPage />} />
        <Route path="/merchant" element={<MerchantDashboard />} />
        <Route path="/admin" element={<AdminMerchants />} />
        <Route path="/admin/transactions" element={<AdminTransactions />} />
      </Routes>
    </Layout>
  );
}

export default App;
