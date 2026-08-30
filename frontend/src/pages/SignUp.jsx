import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const SignUp = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.passwordConfirm) {
      setError('Passwords do not match');
      return;
    }

    try {
      await axios.post(`${API_BASE}/auth/signup`, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      navigate('/signin');
    } catch (err) {
      setError(err.response?.data?.detail || 'Sign up failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--auth-bg-page)' }}>
      <div className="bg-white w-full max-w-5xl rounded-[24px] overflow-hidden flex shadow-2xl">
        {/* Left Panel */}
        <div
          className="hidden md:flex flex-1 p-12 relative overflow-hidden flex-col justify-between"
          style={{ background: 'linear-gradient(135deg, var(--auth-purple-start), var(--auth-purple-end))' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 opacity-20">
            <svg width="100%" height="100%" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="white" strokeWidth="0.5" fill="none" />
              <path d="M0 0 L100 100 M0 100 L100 0" stroke="white" strokeWidth="0.2" />
            </svg>
          </div>

          <div className="z-10">
            <h1 className="text-5xl font-bold text-white mb-4">Join us!</h1>
            <p className="text-white/80 text-lg">Create an account to start detecting oil spills and tracking vessels.</p>
          </div>

          <div className="z-10 flex items-center gap-4 text-white/60 text-sm">
            <p>© 2026 Oil Spill Detective</p>
          </div>

          <div className="absolute bottom-[-20px] right-[-20px] opacity-30">
            <svg width="200" height="200" viewBox="0 0 200 200">
              <path d="M0 100 Q50 50 100 100 T200 100" stroke="white" strokeWidth="2" fill="none" />
              <path d="M0 120 Q50 70 100 120 T200 120" stroke="white" strokeWidth="2" fill="none" />
            </svg>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 p-8 md:p-16 bg-white flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <h2 className="text-3xl font-bold text-[var(--auth-text-dark)] mb-8">Sign Up</h2>

            {error && (
              <div className="mb-6 p-3 bg-red-100 text-red-600 rounded-full text-sm text-center font-medium border border-red-200">
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-[var(--auth-text-muted)] mb-2">Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--auth-text-muted)] w-5 h-5" />
                  <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    type="text"
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--auth-input-bg)] border-none focus:ring-2 focus:ring-[var(--auth-purple-start)] outline-none transition-all"
                    placeholder="Enter username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--auth-text-muted)] mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--auth-text-muted)] w-5 h-5" />
                  <input
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    type="email"
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--auth-input-bg)] border-none focus:ring-2 focus:ring-[var(--auth-purple-start)] outline-none transition-all"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--auth-text-muted)] mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--auth-text-muted)] w-5 h-5" />
                  <input
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full pl-12 pr-12 py-3 rounded-full bg-[var(--auth-input-bg)] border-none focus:ring-2 focus:ring-[var(--auth-purple-start)] outline-none transition-all"
                    placeholder="Create password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--auth-text-muted)] hover:text-[var(--auth-text-dark)]"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--auth-text-muted)] mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--auth-text-muted)] w-5 h-5" />
                  <input
                    name="passwordConfirm"
                    value={formData.passwordConfirm || ''}
                    onChange={handleChange}
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    className="w-full pl-12 pr-12 py-3 rounded-full bg-[var(--auth-input-bg)] border-none focus:ring-2 focus:ring-[var(--auth-purple-start)] outline-none transition-all"
                    placeholder="Confirm password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--auth-text-muted)] hover:text-[var(--auth-text-dark)]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full text-white font-bold transition-transform active:scale-95"
                style={{ background: 'linear-gradient(135deg, var(--auth-purple-start), var(--auth-purple-end))' }}
              >
                Create Account
              </button>
            </form>

            <p className="text-center mt-8 text-sm text-[var(--auth-text-muted)]">
              Already have an account?{' '}
              <button onClick={() => navigate('/signin')} className="text-[var(--auth-purple-start)] font-bold hover:underline">
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
