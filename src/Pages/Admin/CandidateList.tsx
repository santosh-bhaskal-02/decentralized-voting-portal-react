import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi } from "@/services/api/votingApi";
import { toast } from "sonner";

interface Candidate {
  id: number;
  name: string;
  party: string;
  constituency: string;
  logoUrl: string;
  electionType: string;
}

export default function CandidateList() {
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchText, setSearchText] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await adminApi.getCandidates();
      const list = response.data || [];
      const mapped = list.map((candidate: any) => ({
        id: candidate.id ?? candidate.candidateId ?? candidate.Id,
        name: candidate.name ?? candidate.Name ?? "",
        party: candidate.party ?? candidate.Party ?? "",
        constituency: candidate.constituency ?? candidate.Constituency ?? "",
        logoUrl: candidate.logoUrl ?? candidate.logoUrl ?? "",
        electionType: candidate.electionType ?? candidate.ElectionType ?? "StateAssembly",
      }));
      setCandidates(mapped);
    } catch (err: any) {
      console.error("Error loading candidates:", err);
      setErrorMessage("Failed to load candidates");
      toast.error("Failed to load candidates.");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCandidate = async (id: number) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this candidate?",
    );
    if (!confirmDelete) return;

    try {
      const response = await adminApi.deleteCandidate(id);
      setSuccessMessage(response.data?.message || "Candidate deleted successfully");
      toast.success("Candidate deleted successfully!");
      setCandidates(candidates.filter((c) => c.id !== id));
    } catch (err: any) {
      console.error("Error deleting candidate:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Failed to delete candidate";
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const getElectionTypeLabel = (electionType: string) => {
    return electionType === "NationalAssembly" ? "National Assembly" : "State Assembly";
  };

  const filteredCandidates = candidates.filter((candidate) => {
    const search = searchText.toLowerCase();
    return (
      candidate.name.toLowerCase().includes(search) ||
      candidate.party.toLowerCase().includes(search) ||
      candidate.constituency.toLowerCase().includes(search) ||
      getElectionTypeLabel(candidate.electionType).toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="border-b border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">
            ELECTION PARTICIPANTS
          </p>
          <h2 className="text-2xl font-extrabold text-white mt-1">Candidate Registry</h2>
          <p className="text-slate-500 text-xs mt-1">
            View, search, and manage all registered election candidates from a single
            dashboard.
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/add-candidate")}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 text-xs self-start sm:self-auto">
          + Add New Candidate
        </button>
      </div>

      {/* Filter and Table container */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 shadow-2xl p-6 space-y-6">
        {/* Search Filter */}
        <div className="max-w-md">
          <label htmlFor="search" className="sr-only">
            Search candidates
          </label>
          <div className="relative rounded-xl shadow-sm">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 text-sm pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              id="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by name, party, constituency..."
              className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            />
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

        {/* Table View */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3.5">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading candidates registry...</span>
          </div>
        ) : filteredCandidates.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4">Symbol</th>
                  <th className="py-3 px-4">Candidate Name</th>
                  <th className="py-3 px-4">Party</th>
                  <th className="py-3 px-4">Constituency</th>
                  <th className="py-3 px-4">Election Type</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {filteredCandidates.map((candidate) => (
                  <tr
                    key={candidate.id}
                    className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                        {candidate.logoUrl ? (
                          <img
                            src={candidate.logoUrl}
                            className="w-full h-full object-contain"
                            alt="Symbol"
                          />
                        ) : (
                          <span className="text-xs font-bold text-indigo-400">
                            {candidate.name.charAt(0)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      {candidate.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-350">{candidate.party}</td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {candidate.constituency}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xxs font-semibold bg-slate-900 border border-slate-850 text-slate-400">
                        {getElectionTypeLabel(candidate.electionType)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() =>
                          navigate(`/admin/add-candidate?edit=${candidate.id}`)
                        }
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xxs font-bold text-indigo-400 hover:text-indigo-300 transition-all">
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCandidate(candidate.id)}
                        className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg text-xxs font-bold text-rose-400 transition-all">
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
            <h4 className="font-semibold text-slate-400 text-sm">
              No candidates matching search criteria
            </h4>
            <p className="text-slate-500 text-xxs mt-1">
              Try refining your filter words, or click + Add New Candidate above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
