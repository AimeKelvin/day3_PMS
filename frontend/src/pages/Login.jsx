import React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErrorBox } from '../components/State';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ UserName: 'admin', Password: 'admin123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try { await login(form); navigate('/'); }
    catch (err) { setError(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  }

  return <div className="grid min-h-screen place-items-center p-6">
    <form onSubmit={submit} className="card w-full max-w-md space-y-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-slate-400">SwiftWheels Enterprise</p>
        <h1 className="mt-2 text-3xl font-black">Staff Login</h1>
        <p className="mt-1 text-sm text-slate-500">Internal business tool. No customer login.</p>
      </div>
      <ErrorBox message={error} />
      <div><label className="label">Username</label><input className="input" value={form.UserName} onChange={e => setForm({ ...form, UserName: e.target.value })} /></div>
      <div><label className="label">Password</label><input type="password" className="input" value={form.Password} onChange={e => setForm({ ...form, Password: e.target.value })} /></div>
      <button disabled={loading} className="btn btn-primary w-full">{loading ? 'Signing in...' : 'Login'}</button>
      <p className="text-xs text-slate-500">Default: admin / admin123</p>
    </form>
  </div>;
}
