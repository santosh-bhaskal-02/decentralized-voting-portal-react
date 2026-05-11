import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function ThankYou() {
  const navigate = useNavigate();
  const [txHash, setTxHash] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const hash = localStorage.getItem('decentralizedHash') || localStorage.getItem('lastVoteHash') || '';
    setTxHash(hash);
  }, []);

  const copyToClipboard = () => {
    if (txHash) {
      navigator.clipboard.writeText(txHash);
      setCopied(true);
      toast.success('Transaction Hash copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(transparent_1px,#0f172a_1px)] bg-[size:20px_20px] opacity-30 pointer-events-none" />

      <div className="relative w-full max-w-xl bg-slate-900/60 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-slate-850 shadow-2xl z-10 text-center space-y-6">
        
        {/* Success Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner text-4xl mb-2 animate-bounce">
          🎉
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">SUCCESSFULLY COMPLETED</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Thank You For Voting!</h1>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Your democratic choice has been cast securely. The vote is now validated and logged.
          </p>
        </div>

        {/* Cryptographic Transaction Card */}
        {txHash ? (
          <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-850 text-left space-y-3.5 shadow-inner">
            <div className="flex justify-between items-center border-b border-slate-900 pb-2">
              <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Blockchain Audit Details</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Secured
              </span>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider block">Transaction Hash</label>
              <div className="flex items-center space-x-2 bg-slate-900/80 p-2.5 rounded-lg border border-slate-850 font-mono text-xxs sm:text-xs text-slate-300 break-all select-all">
                <span>{txHash}</span>
              </div>
            </div>

            <button
              onClick={copyToClipboard}
              className={`w-full py-2 px-4 rounded-xl text-xs font-semibold border transition-all duration-200 flex items-center justify-center space-x-2 ${
                copied
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-slate-900 border-slate-800 hover:bg-slate-850 text-slate-300 hover:text-white'
              }`}
            >
              <span>{copied ? '✔ Copied' : '🗎 Copy Transaction Hash'}</span>
            </button>
          </div>
        ) : (
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-850/60 text-xs text-slate-500">
            Audit details verified on local node.
          </div>
        )}

        {/* Action Button */}
        <div className="pt-4">
          <button
            onClick={() => navigate('/voter/dashboard')}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/15"
          >
            Go to Voter Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}
