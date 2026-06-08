import React from 'react';
import { useEffect, useState } from 'react';
import api from '../services/api';
import { ErrorBox, Loading } from '../components/State';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard/stats').then(r => setStats(r.data)).catch(() => setError('Failed to load dashboard')); }, []);
  if (error) return <ErrorBox message={error} />;
  if (!stats) return <Loading />;
  const cards = [
    ['Vehicles', stats.vehicles], ['Customers', stats.customers], ['Promotions', stats.promotions],
    ['Promotion Links', stats.promotionLinks], ['Active Promotions', stats.activePromotions],
    ['Available Vehicles', stats.availableVehicles], ['Active Customers', stats.activeCustomers]
  ];
  return <div>
    <h1 className="mb-1 text-3xl font-black">Dashboard</h1>
    <p className="mb-6 text-slate-500">Business overview for SwiftWheels Enterprise.</p>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value]) => <div key={label} className="card"><p className="text-sm text-slate-500">{label}</p><h2 className="mt-2 text-3xl font-black">{value}</h2></div>)}
    </div>
  </div>;
}
