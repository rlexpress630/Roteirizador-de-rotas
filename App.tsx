import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DeliveryProvider, useDelivery } from './context/DeliveryContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import AddDelivery from './pages/AddDelivery';
import ActiveDeliveries from './pages/ActiveDeliveries';
import ProofOfDelivery from './pages/ProofOfDelivery';
import History from './pages/History';
import Settings from './pages/Settings';
import Login from './pages/Login';
import OrderFeed from './pages/OrderFeed';

import CourierProfile from './pages/CourierProfile';

// Componente para proteger rotas privadas
const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user } = useDelivery();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Home />} />
          <Route path="feed" element={<OrderFeed />} />
          <Route path="active" element={<ActiveDeliveries />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<CourierProfile />} />
        </Route>
        
        {/* Full screen routes (no bottom nav) */}
        <Route path="/add" element={
          <ProtectedRoute>
            <div className="h-screen bg-gray-50 dark:bg-dark-bg max-w-md mx-auto shadow-2xl overflow-hidden">
              <AddDelivery />
            </div>
          </ProtectedRoute>
        } />
        <Route path="/proof/:id" element={
          <ProtectedRoute>
            <div className="h-screen bg-gray-50 dark:bg-dark-bg max-w-md mx-auto shadow-2xl overflow-hidden">
              <ProofOfDelivery />
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

const App = () => {
  return (
    <DeliveryProvider>
      <AppRoutes />
    </DeliveryProvider>
  );
};

export default App;