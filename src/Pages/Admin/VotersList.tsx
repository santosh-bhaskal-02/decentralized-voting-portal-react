import React, { useEffect, useState } from 'react';
import { adminApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface Voter {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  dob: string;
  aadhaarNumber: string;
  voterCardNumber: string;
  constituency: string;
  pollingBooth: string;
  hasVoted: boolean;
  isApproved: boolean;
}

export default function VotersList() {
  const [voters, setVoters] = useState<Voter[]>([]);
  const [filteredVoters, setFilteredVoters] = useState<Voter[]>([]);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [totalVoters, setTotalVoters] = useState(0);
  const [votedCount, setVotedCount] = useState(0);
  const [notVotedCount, setNotVotedCount] = useState(0);

  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadVoters = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await adminApi.getAllVoters();
      const data: Voter[] = response.data || [];
      setVoters(data);
      calculateStats(data);
    } catch (err: any) {
      console.error('Error fetching voters:', err);
      setErrorMessage('Failed to load voter list');
      toast.error('Failed to load voter registry.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (list: Voter[]) => {
    setTotalVoters(list.length);
    setVotedCount(list.filter(v => v.hasVoted).length);
    setNotVotedCount(list.filter(v => !v.hasVoted).length);
  };

  useEffect(() => {
    loadVoters();
  }, []);

  useEffect(() => {
    const text = searchText.toLowerCase().trim();
    const filtered = voters.filter((voter) => {
      const name = (voter.fullName || '').toLowerCase();
      const email = (voter.email || '').toLowerCase();
      const epic = (voter.voterCardNumber || '').toLowerCase();

      const matchesText =
        !text || name.includes(text) || email.includes(text) || epic.includes(text);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'voted' && voter.hasVoted) ||
        (statusFilter === 'not-voted' && !voter.hasVoted);

      return matchesText && matchesStatus;
    });
    setFilteredVoters(filtered);
  }, [voters, searchText, statusFilter]);

  const deleteVoter = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this voter?')) return;
    try {
      const response = await adminApi.deleteVoter(id);
      toast.success(response.data?.message || 'Voter deleted successfully');
      loadVoters();
    } catch (err: any) {
      console.error('Failed to delete voter:', err);
      toast.error(err?.response?.data?.message || 'Failed to delete voter');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-4">
        <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">CITIZEN REGISTRY</p>
        <h2 className="text-2xl font-extrabold text-white mt-1">Registered Voters</h2>
        <p className="text-slate-500 text-xs mt-1">
          Monitor registration statistics, inspect voter information cards, and delete voter accounts if necessary.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-400 text-sm font-medium flex items-center space-x-2">
          <span>⚠</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Stats Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 shadow-md">
          <p className="text-xxs text-slate-555 uppercase tracking-wider font-semibold">Total Approved Voters</p>
          <h3 className="text-2xl font-bold mt-1 text-slate-100">{totalVoters}</h3>
          <span className="text-[10px] text-slate-500">Verified identity entries</span>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 shadow-md">
          <p className="text-xxs text-slate-555 uppercase tracking-wider font-semibold">Ballots Submitted</p>
          <h3 className="text-2xl font-bold mt-1 text-emerald-450">{votedCount}</h3>
          <span className="text-[10px] text-slate-500">Has voted successfully</span>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 shadow-md">
          <p className="text-xxs text-slate-555 uppercase tracking-wider font-semibold">Ballots Pending</p>
          <h3 className="text-2xl font-bold mt-1 text-amber-450">{notVotedCount}</h3>
          <span className="text-[10px] text-slate-500">Has not voted yet</span>
        </div>

      </section>

      {/* Filter Options & Table container */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 shadow-2xl p-6 space-y-6">
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex-1 w-full max-w-md">
            <label htmlFor="search" className="sr-only">Search voters</label>
            <div className="relative rounded-xl shadow-sm">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-505 text-sm pointer-events-none">🔍</span>
              <input
                type="text"
                id="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by name, email, EPIC number..."
                className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
              />
            </div>
          </div>

          <div className="w-full sm:w-44 flex flex-col space-y-1.5 self-stretch sm:self-auto justify-end">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 bg-slate-950/80 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            >
              <option value="all">All Voting Status</option>
              <option value="voted">Already Voted</option>
              <option value="not-voted">Not Voted Yet</option>
            </select>
          </div>
        </div>

        {/* Voter List Table View */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading voters registry...</span>
          </div>
        ) : filteredVoters.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4">EPIC Number</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Constituency</th>
                  <th className="py-3 px-4">Booth</th>
                  <th className="py-3 px-4">Voted Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {filteredVoters.map((voter) => (
                  <tr key={voter.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-indigo-400">{voter.voterCardNumber}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">{voter.fullName}</td>
                    <td className="py-3.5 px-4 text-slate-400 truncate max-w-[150px]">{voter.email}</td>
                    <td className="py-3.5 px-4 text-slate-350">{voter.constituency}</td>
                    <td className="py-3.5 px-4 text-slate-405">{voter.pollingBooth}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xxs font-semibold border ${
                        voter.hasVoted
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                      }`}>
                        {voter.hasVoted ? 'Voted' : 'Not Voted'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => deleteVoter(voter.id)}
                        className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg text-xxs font-bold text-rose-400 transition-all"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-950/20 rounded-2xl border border-slate-850/60">
            <div className="text-4xl mb-3">👥</div>
            <h4 className="font-semibold text-slate-400 text-sm">No voters match search filters</h4>
            <p className="text-slate-500 text-xxs mt-1">Try relaxing your search terms or checking different voting status filters.</p>
          </div>
        )}

      </div>

    </div>
  );
}
