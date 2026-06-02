import React, { useEffect, useState } from 'react';
import { adminApi } from '@/services/api/votingApi';
import { toast } from 'sonner';
import { socket, SOCKET_EVENTS } from '@/services/socket';

interface TopCandidate {
  candidateId: number;
  candidateName: string;
  party: string;
  voteCount: number;
}

export default function AdminDashboard() {
  const [totalVoters, setTotalVoters] = useState(0);
  const [pendingVoters, setPendingVoters] = useState(0);
  const [totalCandidates, setTotalCandidates] = useState(0);
  const [totalVotes, setTotalVotes] = useState(0);
  const [topCandidates, setTopCandidates] = useState<TopCandidate[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await adminApi.getDashboardStats();
      const data = response.data;
      setTotalVoters(data.totalVoters || 0);
      setPendingVoters(data.pendingVoters || 0);
      setTotalCandidates(data.totalCandidates || 0);
      setTotalVotes(data.totalVotes || 0);
      setTopCandidates(data.topCandidates || []);
    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err);
      setErrorMessage('Failed to load dashboard data');
      toast.error('Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetElection = async () => {
    const confirmReset = window.confirm(
      'WARNING: This will reset the hasVoted status for all voters and clear all local vote counts. Ensure you have restarted your blockchain node / redeployed the contract to clear the blockchain. Continue?'
    );
    if (!confirmReset) return;

    try {
      const response = await adminApi.resetElection();
      toast.success(response.data?.message || 'Election reset successfully!');
      loadStats();
    } catch (err: any) {
      console.error('Failed to reset election:', err);
      toast.error('Failed to reset election.');
    }
  };

  useEffect(() => {
    loadStats();

    // Auto-refresh dashboard when a new vote is cast
    const handleVoteCast = (data: { hash: string; constituency: string }) => {
      toast.info(`New vote detected in ${data.constituency}`, {
        description: 'Dashboard refreshing...',
      });
      loadStats();
    };

    socket.on(SOCKET_EVENTS.VOTE_CAST, handleVoteCast);

    return () => {
      socket.off(SOCKET_EVENTS.VOTE_CAST, handleVoteCast);
    };
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Hero Header */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950/40 rounded-3xl p-6 sm:p-8 border border-slate-850 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xxs font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20 inline-block">
            Election Control Room
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">Admin Dashboard</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Monitor voters, approvals, candidates, votes, and election activity from one centralized workspace.
          </p>
          <div className="pt-2">
            <button
              onClick={handleResetElection}
              className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 rounded-xl text-rose-450 text-xs font-bold transition-all flex items-center space-x-1.5"
            >
              <span>🔄</span>
              <span>Reset Election Session</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 shadow-inner flex flex-col items-center justify-center text-center md:w-48">
          <span className="text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Votes Cast</span>
          <strong className="text-3xl font-extrabold text-indigo-400">{totalVotes}</strong>
          <p className="text-slate-500 text-xxs mt-1">Encrypted on-chain ballots</p>
        </div>
      </section>

      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-400 text-sm font-medium flex items-center space-x-2">
          <span>⚠</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Stats Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-2xl shadow-inner">
            👥
          </div>
          <div>
            <p className="text-xxs text-slate-500 uppercase tracking-wider font-semibold">Total Voters</p>
            <h2 className="text-2xl font-black text-white mt-0.5">{totalVoters}</h2>
            <span className="text-xxs text-slate-400">Registered citizens</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-2xl shadow-inner">
            ⏳
          </div>
          <div>
            <p className="text-xxs text-slate-500 uppercase tracking-wider font-semibold">Pending Voters</p>
            <h2 className="text-2xl font-black text-white mt-0.5">{pendingVoters}</h2>
            <span className="text-xxs text-slate-400">Waiting for approval</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-2xl shadow-inner">
            🏛
          </div>
          <div>
            <p className="text-xxs text-slate-500 uppercase tracking-wider font-semibold">Candidates</p>
            <h2 className="text-2xl font-black text-white mt-0.5">{totalCandidates}</h2>
            <span className="text-xxs text-slate-400">Election contestants</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center text-2xl shadow-inner">
            🗳
          </div>
          <div>
            <p className="text-xxs text-slate-500 uppercase tracking-wider font-semibold">Votes Counted</p>
            <h2 className="text-2xl font-black text-white mt-0.5">{totalVotes}</h2>
            <span className="text-xxs text-slate-400">Verified receipts</span>
          </div>
        </div>

      </section>

      {/* Main Stats tables and Insights */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Candidates table */}
        <div className="lg:col-span-2 bg-slate-900/40 p-6 rounded-3xl border border-slate-850 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-850 pb-4">
            <div>
              <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">Performance Panel</p>
              <h3 className="text-lg font-bold text-slate-100 mt-0.5">Top Candidates</h3>
            </div>
            <button
              onClick={loadStats}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Refresh Data
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <span className="w-8 h-8 border-4 border-slate-800 border-t-indigo-500 rounded-full animate-spin" />
              <span className="text-xs text-slate-500">Loading performance data...</span>
            </div>
          ) : topCandidates.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 text-xxs font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Party</th>
                    <th className="py-3 px-4">Votes</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60">
                  {topCandidates.map((candidate, index) => (
                    <tr key={candidate.candidateId} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xxs font-bold ${
                          index === 0
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : index === 1
                            ? 'bg-slate-300/10 text-slate-300 border border-slate-300/20'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          #{index + 1}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-200">{candidate.candidateName}</td>
                      <td className="py-3.5 px-4 text-slate-400">{candidate.party}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-300">
                        <span className="bg-slate-950/80 px-2 py-0.5 rounded-md border border-slate-850/80">
                          {candidate.voteCount}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xxs font-semibold ${
                          index === 0
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-slate-850 text-slate-400'
                        }`}>
                          {index === 0 ? 'Leading' : 'Active'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-slate-850/60">
              <div className="text-3xl mb-2">📊</div>
              <h4 className="font-semibold text-slate-400 text-sm">No candidate data available</h4>
              <p className="text-slate-500 text-xxs mt-1">Votecast numbers will appear here after users submit ballots.</p>
            </div>
          )}
        </div>

        {/* Quick Insights panel */}
        <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-850 space-y-6">
          <div className="border-b border-slate-850 pb-4">
            <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">Quick Metrics</p>
            <h3 className="text-lg font-bold text-slate-100 mt-0.5">Insights</h3>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-850/60 rounded-xl">
              <span className="text-slate-400">Total Contesting Candidates</span>
              <strong className="text-slate-200 font-mono text-base">{totalCandidates}</strong>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-850/60 rounded-xl">
              <span className="text-slate-400">Total Valid Ballots Compiled</span>
              <strong className="text-indigo-400 font-mono text-base">{totalVotes}</strong>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-850/60 rounded-xl">
              <span className="text-slate-400">Overall Approved Voters</span>
              <strong className="text-emerald-400 font-mono text-base">{totalVoters - pendingVoters}</strong>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
}
