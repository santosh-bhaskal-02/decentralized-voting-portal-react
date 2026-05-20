import React, { useEffect, useState, useCallback } from 'react';
import { voteApi } from '@/services/api/votingApi';
import { toast } from 'sonner';
import { socket, SOCKET_EVENTS } from '@/services/socket';

interface CandidateResult {
  candidateId: number;
  candidateName: string;
  partyName: string;
  votes: number;
  percentage?: number;
}

interface ConstituencyResult {
  constituency: string;
  winner?: {
    candidateId: number;
    candidateName: string;
    partyName: string;
    votes: number;
  };
  results: CandidateResult[];
  isTie: boolean;
  tieResolved: boolean;
}

interface PartySeat {
  name: string;
  seats: number;
}

export default function Results() {
  const [constituencyResults, setConstituencyResults] = useState<ConstituencyResult[]>([]);
  const [partySeats, setPartySeats] = useState<PartySeat[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadResults = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await voteApi.getResults();
      const data: ConstituencyResult[] = response.data || [];
      
      // Calculate total votes across all areas
      const total = data.reduce((acc, cons) => {
        return acc + cons.results.reduce((s: number, r: CandidateResult) => s + r.votes, 0);
      }, 0);
      setTotalVotes(total);

      // Calculate Party-wise seats
      const partyMap = new Map<string, number>();
      data.forEach(cons => {
        if (cons.winner) {
          const party = cons.winner.partyName;
          partyMap.set(party, (partyMap.get(party) || 0) + 1);
        }
      });

      const sortedParties = Array.from(partyMap.entries())
        .map(([name, seats]) => ({ name, seats }))
        .sort((a, b) => b.seats - a.seats);
      setPartySeats(sortedParties);

      // Calculate percentages for each candidate
      data.forEach(cons => {
        const consTotal = cons.results.reduce((s: number, r: CandidateResult) => s + r.votes, 0);
        cons.results.forEach((r: CandidateResult) => {
          r.percentage = consTotal > 0 ? (r.votes / consTotal) * 105 : 0; // scale slightly or keep actual 100
          r.percentage = consTotal > 0 ? (r.votes / consTotal) * 100 : 0;
        });
      });

      setConstituencyResults(data);
    } catch (err: any) {
      console.error('Error fetching results:', err);
      setErrorMessage(err?.response?.data?.message || 'Failed to load results');
      toast.error('Failed to load live results.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadResults();

    // Listen for real-time results updates from WebSocket
    const handleResultsUpdated = (data: ConstituencyResult[]) => {
      if (data && Array.isArray(data)) {
        // Recalculate totals and percentages on live data
        const total = data.reduce((acc, cons) => {
          return acc + cons.results.reduce((s: number, r: CandidateResult) => s + r.votes, 0);
        }, 0);
        setTotalVotes(total);

        const partyMap = new Map<string, number>();
        data.forEach(cons => {
          if (cons.winner) {
            const party = cons.winner.partyName;
            partyMap.set(party, (partyMap.get(party) || 0) + 1);
          }
        });
        const sortedParties = Array.from(partyMap.entries())
          .map(([name, seats]) => ({ name, seats }))
          .sort((a, b) => b.seats - a.seats);
        setPartySeats(sortedParties);

        data.forEach(cons => {
          const consTotal = cons.results.reduce((s: number, r: CandidateResult) => s + r.votes, 0);
          cons.results.forEach((r: CandidateResult) => {
            r.percentage = consTotal > 0 ? (r.votes / consTotal) * 100 : 0;
          });
        });

        setConstituencyResults(data);
        setIsLoading(false);
      }
    };

    // Show toast notification when a new vote is cast
    const handleVoteCast = (data: { hash: string; constituency: string }) => {
      toast.success(`New vote confirmed in ${data.constituency}`, {
        description: `Tx: ${data.hash.substring(0, 16)}...`,
      });
    };

    socket.on(SOCKET_EVENTS.RESULTS_UPDATED, handleResultsUpdated);
    socket.on(SOCKET_EVENTS.VOTE_CAST, handleVoteCast);

    return () => {
      socket.off(SOCKET_EVENTS.RESULTS_UPDATED, handleResultsUpdated);
      socket.off(SOCKET_EVENTS.VOTE_CAST, handleVoteCast);
    };
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950/40 rounded-3xl p-6 sm:p-8 border border-slate-850 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">LIVE ELECTION RESULTS</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Results Dashboard</h1>
          <p className="text-slate-450 text-sm max-w-xl">
            Securely managing and monitoring real-time election outcomes via blockchain verification.
          </p>
        </div>
        <div className="flex items-center space-x-2 self-start sm:self-auto px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-xs font-bold uppercase tracking-widest">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse mr-1" />
          Live
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-400 text-sm font-medium flex items-center space-x-2">
          <span>⚠</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Summary Seat Tally Grid */}
      {!errorMessage && partySeats.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Party list Seats card */}
          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg space-y-4">
            <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider">Party-wise Seat Tally</h3>
            <div className="space-y-2.5 max-h-[160px] overflow-y-auto">
              {partySeats.map((party) => (
                <div key={party.name} className="flex justify-between items-center bg-slate-950/60 p-2.5 rounded-xl border border-slate-850/60">
                  <span className="text-xs font-semibold text-slate-200">{party.name}</span>
                  <span className="text-xs font-bold text-indigo-400">{party.seats} Seats</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg flex flex-col justify-center space-y-2">
            <p className="text-xxs text-slate-500 uppercase tracking-wider font-semibold">Total Constituencies</p>
            <h2 className="text-3xl font-black text-white">{constituencyResults.length}</h2>
            <span className="text-xxs text-slate-400">Total areas reporting results</span>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 shadow-lg flex flex-col justify-center space-y-2">
            <p className="text-xxs text-slate-500 uppercase tracking-wider font-semibold">Total Votes Counted</p>
            <h2 className="text-3xl font-black text-white">{totalVotes}</h2>
            <span className="text-xxs text-slate-400">Total individual votes cast</span>
          </div>

        </section>
      )}

      {/* Constituency Results Sections */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
          <span className="text-xs text-slate-550">Compiling ballot tallies...</span>
        </div>
      ) : constituencyResults.length > 0 ? (
        <section className="space-y-6">
          {constituencyResults.map((cons) => (
            <div key={cons.constituency} className="bg-slate-900/40 rounded-3xl border border-slate-850 shadow-xl overflow-hidden">
              
              {/* Constituency header */}
              <div className="p-6 bg-slate-950/40 border-b border-slate-850/60 flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="space-y-0.5">
                  <span className="text-xxs font-bold text-indigo-400 uppercase tracking-wider">Constituency</span>
                  <h3 className="text-xl font-bold text-white">{cons.constituency}</h3>
                </div>

                {cons.winner && (
                  <div className="flex items-center space-x-3 bg-indigo-500/10 border border-indigo-500/20 px-4 py-2 rounded-2xl max-w-xs">
                    <div>
                      <span className={`text-[10px] font-bold block uppercase tracking-wider ${
                        cons.tieResolved ? 'text-amber-400' : 'text-indigo-400'
                      }`}>
                        {cons.tieResolved ? 'Winner (by Lottery)' : 'Current Leader'}
                      </span>
                      <strong className="text-xs text-slate-200 block truncate">{cons.winner.candidateName}</strong>
                      <span className="text-[10px] text-indigo-300 font-semibold">{cons.winner.partyName}</span>
                    </div>
                    <span className="text-2xl">🏆</span>
                  </div>
                )}

                {cons.isTie && !cons.tieResolved && (
                  <div className="px-3.5 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-xl">
                    ⚠️ TIE STATUS DETECTED
                  </div>
                )}
              </div>

              {/* Candidates inside constituency grid */}
              <div className="p-6 space-y-4">
                {cons.results.map((result) => (
                  <div key={result.candidateId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-950/20 rounded-2xl border border-slate-850/40">
                    
                    <div className="sm:w-1/4 shrink-0">
                      <h4 className="font-bold text-slate-200 text-sm leading-snug">{result.candidateName}</h4>
                      <span className="text-indigo-400 text-xxs font-semibold uppercase tracking-wider">{result.partyName}</span>
                    </div>

                    <div className="flex-1 flex items-center space-x-4">
                      <div className="flex-1 h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850 shadow-inner">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${result.percentage || 0}%` }}
                        />
                      </div>
                      <div className="w-24 text-right shrink-0">
                        <strong className="text-xs text-slate-200 font-bold block">{result.votes} Votes</strong>
                        <span className="text-slate-500 text-xxs font-mono">{(result.percentage || 0).toFixed(1)}%</span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          ))}
        </section>
      ) : (
        <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-850">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="font-semibold text-lg text-slate-400">No Election Results Yet</h3>
          <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
            Once voting begins and citizens cast their ballots, results will populate dynamically in this area.
          </p>
        </div>
      )}

    </div>
  );
}
