import React, { useEffect, useState } from 'react';
import { adminApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface PendingVoter {
  id: number;
  fullName: string;
  email: string;
  constituency: string;
  voterCardNumber?: string;
}

export default function PendingVoters() {
  const [pendingVoters, setPendingVoters] = useState<PendingVoter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadPending = async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getPendingRegistrations();
      setPendingVoters(response.data || []);
    } catch (err: any) {
      console.error('Failed to load pending registrations:', err);
      toast.error('Failed to load pending registration queue.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleApprove = async (id: number) => {
    const confirmApprove = window.confirm(
      'Are you sure you want to approve this voter? They will receive an email with their credentials.'
    );
    if (!confirmApprove) return;

    try {
      const response = await adminApi.approveVoter(id);
      toast.success(response.data?.message || 'Voter approved successfully!');
      loadPending();
    } catch (err: any) {
      console.error('Approval failed:', err);
      const msg = err?.response?.data?.message || err?.message || 'Server error';
      toast.error('Approval failed: ' + msg);
    }
  };

  const handleReject = async (id: number) => {
    const confirmReject = window.confirm('Are you sure you want to reject this registration?');
    if (!confirmReject) return;

    try {
      const response = await adminApi.rejectVoter(id);
      toast.success(response.data?.message || 'Registration rejected.');
      loadPending();
    } catch (err: any) {
      console.error('Rejection failed:', err);
      const msg = err?.response?.data?.message || err?.message || 'Server error';
      toast.error('Rejection failed: ' + msg);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950/40 rounded-3xl p-6 sm:p-8 border border-slate-850 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">REGISTRATION QUEUE</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Pending Approvals</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Review and approve new voter registration requests to grant them voting access.
          </p>
        </div>
        <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 shadow-inner flex flex-col items-center justify-center text-center sm:w-44">
          <span className="text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1">Queue Size</span>
          <strong className="text-3xl font-extrabold text-indigo-450">{pendingVoters.length} Requests</strong>
        </div>
      </section>

      {/* Main Table view */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 shadow-2xl p-6">
        <div className="border-b border-slate-850 pb-4 mb-6">
          <h3 className="text-lg font-bold text-slate-100">Registration Requests</h3>
          <p className="text-slate-500 text-xs mt-0.5">Carefully verify voter details before approving.</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading registration queue...</span>
          </div>
        ) : pendingVoters.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Constituency</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {pendingVoters.map((voter) => (
                  <tr key={voter.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{voter.fullName}</td>
                    <td className="py-3.5 px-4 text-slate-400">{voter.email}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xxs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {voter.constituency}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleApprove(voter.id)}
                        className="px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-lg text-xxs font-bold text-emerald-450 transition-all"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(voter.id)}
                        className="px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg text-xxs font-bold text-rose-400 transition-all"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-955/20 rounded-2xl border border-slate-850/60 flex flex-col items-center justify-center space-y-3">
            <div className="text-4xl">🎉</div>
            <h4 className="font-semibold text-slate-400 text-sm">No pending registrations!</h4>
            <p className="text-slate-500 text-xxs mt-0.5">The registration queue is completely empty. Excellent work.</p>
          </div>
        )}

      </div>

    </div>
  );
}
