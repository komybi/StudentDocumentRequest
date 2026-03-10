import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('🔄 Login attempt:', { email, password });
      
      await login({ email, password });
      
      console.log('✅ Login successful, checking user data...');
      toast.success('Login successful!');
      
      // Get user data from context after login
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      console.log('👤 User data from localStorage:', user);
      
      // Correct redirection logic based on App.tsx routes
      if (user.role === 'student') {
        console.log('🎓 Redirecting to student dashboard');
        navigate('/dashboard');
      }
      else if (user.role === 'registrar') {
        console.log('🎓 Redirecting to registrar dashboard');
        navigate('/staff/registrar');
      }
      else if (user.role === 'revenue') {
        console.log('🎓 Redirecting to revenue dashboard');
        navigate('/staff/revenue');
      }
      else if (user.role === 'admin') {
        console.log('🎓 Redirecting to admin dashboard');
        navigate('/admin');
      }
      else {
        console.log('🎓 Redirecting to home');
        navigate('/');
      }
    } catch (err: any) {
      console.error('❌ Login error:', err);
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Sign In</h1>
          <p className="text-slate-500 mt-2">Access your university portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="email"
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" /> : <LogIn size={20} />}
            Login
          </button>
        </form>

        <div className="mt-8 p-4 bg-slate-50 rounded-lg text-xs text-slate-400 space-y-1">
          <p className="font-bold">Quick Test Access:</p>
          <p>Student: student@example.com / password</p>
          <p>Registrar: registrar@example.com / password</p>
          <p>Revenue: revenue@example.com / password</p>
        </div>
      </div>
    </div>
  );
};

export default Login;