import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Brain, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-[#F8FAFC] font-sans flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="w-10 h-10 rounded bg-[#3B82F6] flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">IndustrialBrain</span>
        </div>

        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-8">
          <h1 className="text-[24px] font-semibold text-[#F8FAFC] mb-2">Sign in</h1>
          <p className="text-[15px] text-[#94A3B8] mb-8">Access your operational intelligence platform</p>

          {error && (
            <div className="flex items-center gap-2 mb-6 p-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] text-[14px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[13px] font-semibold text-[#94A3B8] mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@industrialbrain.com"
                className="w-full bg-[#020617] border border-[#1E293B] rounded-lg py-2.5 px-4 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors placeholder:text-[#64748B]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#94A3B8] mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-[#020617] border border-[#1E293B] rounded-lg py-2.5 px-4 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors placeholder:text-[#64748B]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-50 text-white py-2.5 rounded-lg text-[15px] font-medium transition-colors"
            >
              {loading ? 'Signing in...' : <>Sign in <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-[12px] text-[#64748B] mt-6 text-center">
            Demo: admin@industrialbrain.com / demo1234
          </p>
        </div>

        <p className="text-center text-[14px] text-[#94A3B8] mt-6">
          <Link to="/" className="hover:text-[#F8FAFC] transition-colors">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
