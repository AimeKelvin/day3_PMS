import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Car, Gift, LayoutDashboard, Link2, LogOut, UserRound, Users, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/vehicles', 'Vehicles', Car],
  ['/customers', 'Customers', UserRound],
  ['/promotions', 'Promotions', Gift],
  ['/promotion-vehicles', 'Promotion Links', Link2],
  ['/reports', 'Reports', FileText],
  ['/users', 'Users', Users]
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function signOut() {
    await logout();
    navigate('/login');
  }

  return <div className="min-h-screen lg:flex">
    <aside className="border-r border-slate-200 bg-white p-4 lg:w-72">
      <div className="mb-6">
        <h1 className="text-xl font-black">SwiftWheels</h1>
        <p className="text-sm text-slate-500">Enterprise PMS</p>
      </div>
      <nav className="grid gap-2">
        {links.filter(([path]) => user?.Role === 'Admin' || path !== '/users').map(([path, label, Icon]) => (
          <NavLink key={path} to={path} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
        <NavLink to="/profile" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
          <UserRound size={18} /> My Profile
        </NavLink>
      </nav>
    </aside>
    <main className="flex-1 p-4 lg:p-8">
      <header className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Logged in as</p>
          <h2 className="font-black">{user?.UserName} <span className="text-sm font-semibold text-slate-500">({user?.Role})</span></h2>
        </div>
        <button onClick={signOut} className="btn btn-soft flex items-center gap-2"><LogOut size={16} /> Logout</button>
      </header>
      <Outlet />
    </main>
  </div>;
}
