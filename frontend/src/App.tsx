import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PayPage from './pages/PayPage';
import MerchantDashboard from './pages/MerchantDashboard';
import AdminMerchants from './pages/AdminMerchants';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pay/:id" element={<PayPage />} />
        <Route path="/merchant" element={<MerchantDashboard />} />
        <Route path="/admin" element={<AdminMerchants />} />
      </Routes>
    </Layout>
  );
}

export default App;
