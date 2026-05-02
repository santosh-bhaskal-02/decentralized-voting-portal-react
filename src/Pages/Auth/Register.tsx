import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi, constituencyApi, pollingBoothApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface Constituency {
  id: number;
  name: string;
}

interface PollingBooth {
  id: number;
  name: string;
  constituencyId: number;
}

export default function Register() {
  const navigate = useNavigate();

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [dob, setDob] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [voterCardNumber, setVoterCardNumber] = useState('');
  const [password, setPassword] = useState('');
  const [constituency, setConstituency] = useState('');
  const [pollingBooth, setPollingBooth] = useState('');

  // Dropdown lists
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);
  const [booths, setBooths] = useState<PollingBooth[]>([]);

  // UI state
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [detailsFetched, setDetailsFetched] = useState(false);

  // Load constituencies on mount
  useEffect(() => {
    const fetchConstituencies = async () => {
      try {
        const response = await constituencyApi.getConstituencies();
        setConstituencies(response.data || []);
      } catch (err: any) {
        console.error('Error fetching constituencies:', err);
      }
    };
    fetchConstituencies();
  }, []);

  // Handle constituency change to fetch booths
  const handleConstituencyChange = async (constituencyName: string) => {
    setConstituency(constituencyName);
    setPollingBooth('');
    setBooths([]);

    const selected = constituencies.find(c => c.name === constituencyName);
    if (selected && selected.id) {
      try {
        const response = await pollingBoothApi.getBoothsByConstituency(selected.id);
        setBooths(response.data || []);
      } catch (err: any) {
        console.error('Error fetching polling booths:', err);
      }
    }
  };

  // Fetch Aadhaar details
  const fetchDetailsByAadhaar = async (e: React.MouseEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    setDetailsFetched(false);

    if (!aadhaarNumber.trim()) {
      setErrorMessage('Please enter Aadhaar number.');
      return;
    }

    if (!/^\d{12}$/.test(aadhaarNumber.trim())) {
      setErrorMessage('Aadhaar number must be exactly 12 digits.');
      return;
    }

    setIsFetching(true);

    try {
      const response = await authApi.fetchByAadhaar(aadhaarNumber.trim());
      setIsFetching(false);
      const data = response.data;

      setFullName(data.fullName || '');
      setEmail(data.email || '');
      setMobileNumber(data.mobileNumber || '');
      setDob(data.dob ? data.dob.split('T')[0] : '');
      setVoterCardNumber(data.voterCardNumber || '');

      setDetailsFetched(true);
      setSuccessMessage('Details fetched successfully from dataset.');
      toast.success('Details fetched from Aadhaar database!');
    } catch (error: any) {
      setIsFetching(false);
      clearFetchedData(false);
      const msg = error?.response?.data?.message || error?.response?.data || error?.message || 'Aadhaar number not found in dataset.';
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (!detailsFetched) {
      setErrorMessage('Please fetch details using Aadhaar first.');
      return;
    }

    if (!fullName || !email || !mobileNumber || !dob || !aadhaarNumber || !voterCardNumber || !password || !constituency || !pollingBooth) {
      setErrorMessage('Please fill all fields correctly.');
      return;
    }

    const registerData = {
      fullName,
      email,
      mobileNumber,
      dob,
      aadhaarNumber: aadhaarNumber.trim(),
      voterCardNumber,
      password: password.trim(),
      constituency,
      pollingBooth
    };

    setIsLoading(true);

    try {
      const response = await authApi.register(registerData);
      setIsLoading(false);

      setSuccessMessage(response.data?.message || 'Registration successful!');
      toast.success(response.data?.message || 'Registration successful!');
      setErrorMessage('');

      setTimeout(() => {
        clearFetchedData();
        navigate('/login');
      }, 1200);
    } catch (error: any) {
      setIsLoading(false);
      const msg = error?.response?.data?.message || error?.response?.data || error?.message || 'Registration failed';
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const clearFetchedData = (clearAadhaar = true) => {
    setFullName('');
    setEmail('');
    setMobileNumber('');
    setDob('');
    setVoterCardNumber('');
    setPassword('');
    setDetailsFetched(false);
    setShowPassword(false);
    if (clearAadhaar) {
      setAadhaarNumber('');
    }
  };

  const allowOnlyNumbers = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (allowedKeys.includes(e.key)) return;
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(transparent_1px,#0f172a_1px)] bg-[size:20px_20px] opacity-40 pointer-events-none" />

      <div className="relative w-full max-w-4xl bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-2xl z-10">
        
        <div className="mb-8 text-center max-w-xl mx-auto">
          <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-1">ONLINE REGISTRATION</p>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Create Voter Account</h2>
          <p className="text-slate-400 mt-2 text-sm">
            Enter your Aadhaar number to fetch details, then select your constituency and create a secure password.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          
          {/* Step 1: Aadhaar Fetch */}
          <div className="bg-slate-950/60 p-6 rounded-2xl border border-slate-800/80">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center">
              <span className="w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs mr-2 font-bold">1</span>
              Aadhaar Verification
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-8">
                <label htmlFor="aadhaarNumber" className="block text-sm font-medium text-slate-400 mb-2">
                  Aadhaar Number (12 Digits)
                </label>
                <input
                  type="text"
                  id="aadhaarNumber"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  onKeyDown={allowOnlyNumbers}
                  maxLength={12}
                  disabled={detailsFetched}
                  placeholder="Enter 12-digit Aadhaar number"
                  className="block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-60 transition-all"
                />
              </div>
              <div className="md:col-span-4">
                {detailsFetched ? (
                  <button
                    type="button"
                    onClick={() => clearFetchedData(true)}
                    className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl transition-all"
                  >
                    Clear & Reset
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={fetchDetailsByAadhaar}
                    disabled={isFetching}
                    className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center space-x-2"
                  >
                    {isFetching ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        <span>Fetching...</span>
                      </>
                    ) : (
                      <span>Fetch Details</span>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Auto-Filled Details & Voting Details */}
          {detailsFetched && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-slate-950/60 p-6 rounded-2xl border border-slate-800/80">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center">
                  <span className="w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs mr-2 font-bold">2</span>
                  Voter Details & Preferences
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      disabled
                      className="w-full px-4 py-3 bg-slate-900/60 border border-slate-850 rounded-xl text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  {/* Voter Card Number */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Voter Card Number (EPIC)</label>
                    <input
                      type="text"
                      value={voterCardNumber}
                      disabled
                      className="w-full px-4 py-3 bg-slate-900/60 border border-slate-850 rounded-xl text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-4 py-3 bg-slate-900/60 border border-slate-850 rounded-xl text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Mobile Number</label>
                    <input
                      type="text"
                      value={mobileNumber}
                      disabled
                      className="w-full px-4 py-3 bg-slate-900/60 border border-slate-850 rounded-xl text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Date of Birth</label>
                    <input
                      type="date"
                      value={dob}
                      disabled
                      className="w-full px-4 py-3 bg-slate-900/60 border border-slate-850 rounded-xl text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  {/* Password Selection */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Create Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Choose a strong password"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-sm font-semibold text-indigo-400 hover:text-indigo-300"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  {/* Constituency Dropdown */}
                  <div>
                    <label htmlFor="constituency" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Select Constituency
                    </label>
                    <select
                      id="constituency"
                      value={constituency}
                      onChange={(e) => handleConstituencyChange(e.target.value)}
                      required
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    >
                      <option value="">-- Choose Constituency --</option>
                      {constituencies.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Polling Booth Dropdown */}
                  <div>
                    <label htmlFor="pollingBooth" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Select Polling Booth
                    </label>
                    <select
                      id="pollingBooth"
                      value={pollingBooth}
                      onChange={(e) => setPollingBooth(e.target.value)}
                      required
                      disabled={!constituency}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <option value="">-- Choose Polling Booth --</option>
                      {booths.map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
              </div>
            </div>
          )}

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

          {detailsFetched && (
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Submitting Registration...</span>
                </>
              ) : (
                <span>Register Account</span>
              )}
            </button>
          )}

          <div className="pt-4 text-center text-sm text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-4">
              Login to Dashboard
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
