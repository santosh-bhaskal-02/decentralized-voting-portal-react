import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setLogOut } from '@/store/slice/auth.slice';
import { adminApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

export default function VoterDashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);

  const [hasVoted, setHasVoted] = useState(false);
  const [totalCandidates, setTotalCandidates] = useState(0);
  const [electionStatus] = useState('Active');

  useEffect(() => {
    // Check if voter has voted
    const savedHasVoted = localStorage.getItem('hasVoted') === 'true';
    setHasVoted(savedHasVoted);

    // Fetch total candidates count
    const loadCandidatesCount = async () => {
      try {
        const response = await adminApi.getCandidates();
        setTotalCandidates(response.data?.length || 0);
      } catch (err: any) {
        console.error('Error fetching candidates count:', err);
      }
    };

    loadCandidatesCount();
  }, []);

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?');
    if (confirmLogout) {
      dispatch(setLogOut());
      toast.success('Logged out successfully.');
      navigate('/login');
    }
  };

  const handleVoteClick = () => {
    if (!hasVoted) {
      navigate('/voter/vote');
    } else {
      toast.info('You have already submitted your vote.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/20">
              OVS
            </div>
            <div>
              <h2 className="font-bold leading-tight text-sm sm:text-base">Online Voting System</h2>
              <p className="text-slate-500 text-xxs sm:text-xs">Secure digital election portal</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5" />
              Active Session
            </span>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-xl border border-slate-800 hover:bg-slate-900 text-xs sm:text-sm font-semibold transition-all"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome & Profile Hero Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-gradient-to-br from-slate-900/60 to-indigo-950/30 rounded-3xl p-6 sm:p-8 border border-slate-800/80 shadow-2xl items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
              VOTER CONSOLE
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Voter'}
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-xl">
              View your election credentials, review candidate lists, and cast your ballot securely.
              Every registered citizen has exactly one vote.
            </p>
            <div className="pt-2">
              <button
                onClick={handleVoteClick}
                disabled={hasVoted}
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20"
              >
                {hasVoted ? 'Already Voted' : 'Vote Now'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800/80 shadow-inner">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                Voter Profile
              </h3>
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">EPIC Number:</span>
                  <span className="font-semibold text-indigo-300">{user?.voterCardNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Constituency:</span>
                  <span className="font-semibold text-slate-200">{user?.constituency || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Polling Booth:</span>
                  <span className="font-semibold text-slate-200">{user?.pollingBooth || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-2xl">
              🗳️
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Total Candidates</p>
              <h3 className="text-2xl font-bold mt-0.5">{totalCandidates}</h3>
            </div>
          </div>

          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-2xl">
              {hasVoted ? '✔' : '✖'}
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Vote Status</p>
              <h3 className={`text-sm sm:text-base font-bold mt-0.5 ${hasVoted ? 'text-emerald-400' : 'text-amber-400'}`}>
                {hasVoted ? 'Vote Submitted' : 'Not Voted Yet'}
              </h3>
            </div>
          </div>

          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center text-2xl">
              🗓️
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Election Status</p>
              <h3 className="text-lg font-bold text-sky-400 mt-0.5">{electionStatus}</h3>
            </div>
          </div>

        </section>

        {/* Bottom Details Grid */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Instructions */}
          <div className="md:col-span-7 bg-slate-900/30 p-6 sm:p-8 rounded-2xl border border-slate-850">
            <h2 className="text-xl font-bold mb-4">Instructions for Voters</h2>
            <ul className="space-y-3 text-slate-400 text-sm list-disc pl-5">
              <li>Use your valid voter credentials to access the portal.</li>
              <li>Check candidate details and affiliations carefully before submitting.</li>
              <li>You can cast your vote only once; double submissions are locked by smart contract.</li>
              <li>Once submitted, your vote is cryptographically secured on the blockchain. It cannot be altered or removed.</li>
            </ul>
          </div>

          {/* Action Prompt */}
          <div className="md:col-span-5 bg-gradient-to-br from-indigo-950/30 to-slate-900/30 p-6 sm:p-8 rounded-2xl border border-indigo-900/30 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">Ready to Vote?</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Click the button below to load the voting ballot and cast your choice securely.
              </p>
            </div>
            <div className="mt-6">
              <button
                onClick={handleVoteClick}
                disabled={hasVoted}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md"
              >
                {hasVoted ? 'Vote Already Submitted' : 'Go to Voting Page'}
              </button>
            </div>
          </div>

        </section>

      </main>
    </div>
  );
}
