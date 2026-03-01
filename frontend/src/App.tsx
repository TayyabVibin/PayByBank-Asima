import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PayPage from './pages/PayPage';
import BankSelectPage from './pages/BankSelectPage';
import ReceiptPage from './pages/ReceiptPage';
import MerchantDashboard from './pages/MerchantDashboard';
import AdminGate from './pages/AdminGate';
import AdminMerchants from './pages/AdminMerchants';
import AdminTransactions from './pages/AdminTransactions';
import MerchantSettings from './pages/MerchantSettings';
import MerchantReceipts from './pages/MerchantReceipts';
import SupportForm from './pages/SupportForm';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pay/:id" element={<PayPage />} />
        <Route path="/pay/:id/select-bank" element={<BankSelectPage />} />
        <Route path="/receipt/:id" element={<ReceiptPage />} />
        <Route path="/merchant" element={<MerchantDashboard />} />
        <Route path="/merchant/settings" element={<MerchantSettings />} />
        <Route path="/merchant/receipts" element={<MerchantReceipts />} />
        <Route path="/merchant/support" element={<SupportForm />} />
        <Route path="/admin" element={<AdminGate><AdminMerchants /></AdminGate>} />
        <Route path="/admin/transactions" element={<AdminGate><AdminTransactions /></AdminGate>} />
      </Routes>
    </Layout>
  );
}

export default App;
