import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TablesPage from './pages/TablesPage';
import OrderPage from './pages/OrderPage';
import CheckoutPage from './pages/CheckoutPage';
import './styles/index.css';
import './styles/print.css';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/tables" replace />} />
        <Route path="/tables" element={<TablesPage />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="/checkout/:tableId" element={<CheckoutPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
