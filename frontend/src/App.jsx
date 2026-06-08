import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Customers from './pages/Customers';
import Promotions from './pages/Promotions';
import PromotionVehicles from './pages/PromotionVehicles';
import Users from './pages/Users';
import Profile from './pages/Profile';
import Reports from './pages/Reports';

function AdminOnly({ children }) {
  const { user } = useAuth();
  if (user?.Role !== 'Admin') return <Navigate to="/profile" replace />;
  return children;
}

export default function App() {
  return <AuthProvider>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="customers" element={<Customers />} />
        <Route path="promotions" element={<Promotions />} />
        <Route path="promotion-vehicles" element={<PromotionVehicles />} />
        <Route path="reports" element={<Reports />} />
        <Route path="profile" element={<Profile />} />
        <Route path="users" element={<AdminOnly><Users /></AdminOnly>} />
      </Route>
    </Routes>
  </AuthProvider>;
}
