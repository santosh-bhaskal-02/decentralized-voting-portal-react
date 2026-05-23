import React, { useEffect, useState } from 'react';
import { voteApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface Block {
  id: number;
  candidateId: number;
  constituency: string;
  voteDate: string;
  hash: string;
  previousHash: string;
}

interface AuditResult {
  isValid: boolean;
  count: number;
  timestamp: string;
}

export default function BlockchainAudit() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadTrail = async () => {
    try {
      const response = await voteApi.getAuditTrail();
      setBlocks(response.data || []);
    } catch (err: any) {
      console.error('Failed to load audit trail:', err);
      toast.error('Failed to load blockchain ledger blocks.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTrail();
  }, []);

  const runAudit = async () => {
    setIsChecking(true);
    setAuditResult(null);

    // Simulate 1s check for visual feedback
    setTimeout(async () => {
      try {
        const response = await voteApi.verifyBlockchain();
        const data = response.data;
        const res: AuditResult = {
          isValid: data.isValid ?? true,
          count: data.count ?? blocks.length,
          timestamp: new Date().toLocaleTimeString()
        };
        setAuditResult(res);

        if (res.isValid) {
          toast.success('Blockchain integrity verified! No tampering detected.');
        } else {
          toast.error('Integrity Compromised! Blockchain state is corrupted.');
        }

        loadTrail();
      } catch (err: any) {
        console.error('Audit failed:', err);
        toast.error('Audit failed due to server error.');
      } finally {
        setIsChecking(false);
      }
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950/40 rounded-3xl p-6 sm:p-8 border border-slate-850 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">SECURITY MODULE</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Blockchain Integrity Audit</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Real-time cryptographic verification of the immutable ledger ballot box.
          </p>
        </div>
        <button
          onClick={runAudit}
          disabled={isChecking}
          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 text-xs flex items-center justify-center space-x-2 shrink-0"
        >
          {isChecking ? (
            <>
              <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              <span>Verifying Chain...</span>
            </>
          ) : (
            <span>Run Audit Now</span>
          )}
        </button>
      </section>

      {/* Audit Status Banner */}
      {auditResult && (
        <div
          className={`flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 ${
            auditResult.isValid
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          }`}
        >
          <div className="text-3xl shrink-0">{auditResult.isValid ? '✅' : '❌'}</div>
          <div className="flex-1 space-y-0.5">
            <h3 className="font-extrabold text-lg">
              {auditResult.isValid ? 'Blockchain Verified' : 'Integrity Compromised!'}
            </h3>
            <p className="text-xs opacity-90">
              {auditResult.isValid
                ? `All ${auditResult.count} blocks are cryptographically linked and untampered.`
                : 'One or more blocks have been tampered with. System integrity is broken.'}
            </p>
          </div>
          <div className="text-xxs font-bold opacity-60 shrink-0 font-mono">
            Checked at {auditResult.timestamp}
          </div>
        </div>
      )}

      {/* Blockchain Ledger Trail Visualisation */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-850">
        <div className="border-b border-slate-850 pb-4 mb-6">
          <h3 className="text-lg font-bold text-slate-100">Blockchain Block Trail</h3>
          <p className="text-slate-500 text-xs mt-0.5">Immutable record of votes cryptographically secured.</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading ledger block history...</span>
          </div>
        ) : blocks.length > 0 ? (
          <div className="space-y-6 relative pl-8 border-l border-slate-800 ml-4">
            {blocks.map((block, index) => (
              <div
                key={block.id}
                className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 relative transition-transform duration-250 hover:translate-x-1 shadow-md"
              >
                
                {/* Node connection bubble pin */}
                <div className="absolute left-[-42px] top-[26px] w-5 h-5 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                </div>

                <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-4">
                  <span className="inline-flex px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xxs font-bold">
                    BLOCK #{block.id}
                  </span>
                  <span className="text-slate-500 text-xxs font-semibold font-mono">
                    {new Date(block.voteDate).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs mb-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Candidate ID</label>
                    <span className="font-bold text-slate-200">{block.candidateId}</span>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Constituency</label>
                    <span className="font-bold text-slate-200">{block.constituency}</span>
                  </div>
                </div>

                {/* Hashes section */}
                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850/60 flex flex-col md:flex-row md:items-center gap-3 text-[10px] font-mono font-semibold">
                  <div className="flex-1 min-w-0">
                    <span className="text-slate-500 block uppercase tracking-wider mb-1">Previous Hash</span>
                    <div className="bg-slate-950 p-2 rounded border border-slate-900 truncate text-slate-400 select-all" title={block.previousHash}>
                      {block.previousHash}
                    </div>
                  </div>
                  <div className="text-center text-slate-650 hidden md:block select-none text-base">🔗</div>
                  <div className="flex-1 min-w-0">
                    <span className="text-indigo-400 block uppercase tracking-wider mb-1">Block Hash</span>
                    <div className="bg-slate-950 p-2 rounded border border-slate-900 truncate text-indigo-300 select-all" title={block.hash}>
                      {block.hash}
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-955/20 rounded-2xl border border-slate-850/60">
            <p className="text-slate-550 text-xs">No blocks have been created in the ledger chain yet.</p>
          </div>
        )}
      </div>

    </div>
  );
}
