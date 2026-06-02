import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredential } from '@/store/slice/auth.slice';
import { authApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [voterCardNumber, setVoterCardNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!voterCardNumber.trim() || !password.trim()) {
      setErrorMessage('Please enter Voter Card Number and Password.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.login({
        voterCardNumber: voterCardNumber.trim(),
        password: password.trim(),
      });

      setIsLoading(false);
      const data = response.data;

      if (data.hasVoted === true) {
        setErrorMessage('You have already voted. You cannot login again.');
        toast.error('You have already voted. Access denied.');
        return;
      }

      setSuccessMessage(data.message || 'Login successful!');
      toast.success(data.message || 'Login successful!');

      const user = {
        voterId: data.user?.sub || data.voterId || '',
        voterCardNumber: data.user?.identifier || data.voterCardNumber || voterCardNumber,
        name: data.user?.name || data.name || data.fullName || '',
        email: data.user?.email || data.email || '',
        constituency: data.user?.constituency || data.constituency || '',
        pollingBooth: data.user?.pollingBooth || data.pollingBooth || '',
        role: data.user?.role || data.role || 'Voter',
        hasVoted: data.user?.hasVoted ?? data.hasVoted ?? false,
        token: data.accessToken,
      };

      dispatch(setCredential(user));

      setTimeout(() => {
        if (user.role.toLowerCase() === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/voter/dashboard');
        }
      }, 1000);
    } catch (error: any) {
      setIsLoading(false);
      const msg = error?.response?.data?.message || error?.response?.data || error?.message || 'Invalid Voter Card Number or Password.';
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(transparent_1px,#0f172a_1px)] bg-[size:20px_20px] opacity-40 pointer-events-none" />

      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        
        {/* Brand Panel */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-8 text-white px-4">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-2xl shadow-lg shadow-indigo-500/30">
              OVS
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">ONLINE VOTING SYSTEM</p>
              <h1 className="text-2xl font-bold tracking-tight">Vote Securely. Vote Smart.</h1>
            </div>
          </div>

          <p className="text-slate-400 text-lg leading-relaxed max-w-xl">
            A modern digital election platform designed for secure voter access, one-time voting validation, and seamless election participation.
          </p>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-slate-800/80 shadow-2xl max-w-xl">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
              Trusted Platform
            </span>
            <h2 className="text-xl font-bold mb-2">Professional Election Access Portal</h2>
            <p className="text-slate-400 text-sm">
              Login with your voter credentials to enter a secure voting environment built for transparency, speed, and reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl">
            <div className="flex items-start space-x-3">
              <span className="text-2xl">🔐</span>
              <div>
                <h3 className="font-semibold text-slate-200">Secure Auth</h3>
                <p className="text-xs text-slate-400 mt-0.5">Protected login flow for verified users.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-2xl">🗳️</span>
              <div>
                <h3 className="font-semibold text-slate-200">One Voter, One Vote</h3>
                <p className="text-xs text-slate-400 mt-0.5">Ensures everyone can cast only one vote.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-2xl">⚡</span>
              <div>
                <h3 className="font-semibold text-slate-200">Fast Entry</h3>
                <p className="text-xs text-slate-400 mt-0.5">Simple and quick dashboard access.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Login Panel */}
        <div className="lg:col-span-5">
          <div className="bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-2xl">
            <div className="mb-8">
              <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-1">WELCOME BACK</p>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Sign In</h2>
              <p className="text-slate-400 mt-2 text-sm">
                Enter your voter card number and password to continue.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label htmlFor="voterCardNumber" className="block text-sm font-medium text-slate-300 mb-2">
                  Voter Card Number
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    🪪
                  </div>
                  <input
                    type="text"
                    id="voterCardNumber"
                    value={voterCardNumber}
                    onChange={(e) => setVoterCardNumber(e.target.value)}
                    required
                    placeholder="Enter voter card number"
                    className="block w-full pl-11 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                  Password
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    🔒
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter password"
                    className="block w-full pl-11 pr-20 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {successMessage && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-medium">
                  {successMessage}
                </div>
              )}

              {errorMessage && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm font-medium">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Login to Dashboard</span>
                )}
              </button>

              <div className="pt-4 text-center text-sm text-slate-400">
                New voter?{' '}
                <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-4">
                  Create account
                </Link>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
