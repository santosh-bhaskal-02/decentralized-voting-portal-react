import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { adminApi, partyApi, constituencyApi } from "@/services/api/votingApi";
import { toast } from "sonner";

interface Party {
  id?: number;
  name: string;
  logoUrl: string;
}

interface Constituency {
  id?: number;
  name: string;
}

export default function AddCandidate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editIdParam = searchParams.get("edit");

  const [name, setName] = useState("");
  const [party, setParty] = useState("");
  const [position, setPosition] = useState("");
  const [constituency, setConstituency] = useState("");
  const [logoUrl, setlogoUrl] = useState("");
  const [electionType, setElectionType] = useState("StateAssembly");

  const [parties, setParties] = useState<Party[]>([]);
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    loadParties();
    loadConstituencies();

    if (editIdParam) {
      const id = parseInt(editIdParam, 10);
      if (!isNaN(id)) {
        setEditMode(true);
        setEditId(id);
        loadCandidateDetails(id);
      }
    }
  }, [editIdParam]);

  const loadParties = async () => {
    try {
      const response = await partyApi.getParties();
      setParties(response.data || []);
    } catch (err: any) {
      console.error("Failed to load parties:", err);
    }
  };

  const loadConstituencies = async () => {
    try {
      const response = await constituencyApi.getConstituencies();
      setConstituencies(response.data || []);
    } catch (err: any) {
      console.error("Failed to load constituencies:", err);
    }
  };

  const loadCandidateDetails = async (id: number) => {
    try {
      const response = await adminApi.getCandidates();
      const list = response.data || [];
      const candidate = list.find((c: any) => (c.id ?? c.candidateId ?? c.Id) === id);
      if (candidate) {
        setName(candidate.name || candidate.Name || "");
        setParty(candidate.party || candidate.Party || "");
        setPosition(candidate.position || candidate.Position || "");
        setConstituency(candidate.constituency || candidate.Constituency || "");
        setlogoUrl(candidate.logoUrl || candidate.logoUrl || "");
        setElectionType(
          candidate.electionType || candidate.ElectionType || "StateAssembly",
        );
      }
    } catch (err: any) {
      console.error("Failed to load candidate details:", err);
      setErrorMessage("Failed to load candidate details.");
      toast.error("Failed to load candidate details.");
    }
  };

  const handlePartyChange = (partyName: string) => {
    setParty(partyName);
    const selected = parties.find((p) => p.name === partyName);
    if (selected) {
      setlogoUrl(selected.logoUrl);
    } else {
      setlogoUrl("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!name.trim() || !party.trim() || !constituency.trim()) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    const candidateData = {
      name: name.trim(),
      party: party.trim(),
      position: position.trim(),
      constituency: constituency.trim(),
      logoUrl: logoUrl.trim(),
      electionType,
    };

    setIsSubmitting(true);

    try {
      if (editMode && editId) {
        const response = await adminApi.updateCandidate(editId, candidateData);
        setSuccessMessage(response.data?.message || "Candidate updated successfully.");
        toast.success("Candidate updated successfully!");
        setTimeout(() => {
          navigate("/admin/candidate-list");
        }, 1200);
      } else {
        const response = await adminApi.addCandidate(candidateData);
        setSuccessMessage(response.data?.message || "Candidate added successfully.");
        toast.success("Candidate added successfully!");
        clearForm();
      }
    } catch (err: any) {
      console.error("Submit Candidate Error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Failed to save candidate details.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearForm = () => {
    setName("");
    setParty("");
    setPosition("");
    setConstituency("");
    setlogoUrl("");
    setElectionType("StateAssembly");
    setSuccessMessage("");
    setErrorMessage("");
    if (editMode) {
      navigate("/admin/candidate-list");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-slate-900 pb-4 flex justify-between items-center">
        <div>
          <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">
            ELECTION REGISTER
          </p>
          <h2 className="text-2xl font-extrabold text-white mt-1">
            {editMode ? "Edit Candidate Details" : "Register New Candidate"}
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            {editMode
              ? "Update candidate information and election type."
              : "Create candidate entry for voters ballot."}
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/candidate-list")}
          className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 rounded-xl text-xs font-semibold">
          Cancel
        </button>
      </div>

      {/* Form Card */}
      <div className="bg-slate-900/40 p-6 sm:p-8 rounded-3xl border border-slate-850 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Candidate Name */}
            <div className="flex flex-col space-y-2">
              <label
                htmlFor="name"
                className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Candidate Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter candidate's full name"
                className="px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
              />
            </div>

            {/* Position */}
            <div className="flex flex-col space-y-2">
              <label
                htmlFor="position"
                className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Position / Designation (Optional)
              </label>
              <input
                type="text"
                id="position"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g. MLA, MP, Representative"
                className="px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
              />
            </div>

            {/* Party Select */}
            <div className="flex flex-col space-y-2">
              <label
                htmlFor="party"
                className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Political Party
              </label>
              <select
                id="party"
                value={party}
                onChange={(e) => handlePartyChange(e.target.value)}
                required
                className="px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm">
                <option value="">-- Select Political Party --</option>
                {Array.isArray(parties) && parties.length > 0 ? (
                  parties.map((p: any) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))
                ) : (
                  <option value="Independent">Independent</option>
                )}
              </select>
            </div>

            {/* Election Type */}
            <div className="flex flex-col space-y-2">
              <label
                htmlFor="electionType"
                className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Election Type
              </label>
              <select
                id="electionType"
                value={electionType}
                onChange={(e) => setElectionType(e.target.value)}
                required
                className="px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm">
                <option value="StateAssembly">State Assembly</option>
                <option value="NationalAssembly">National Assembly</option>
              </select>
            </div>

            {/* Constituency Select */}
            <div className="flex flex-col space-y-2">
              <label
                htmlFor="constituency"
                className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Constituency
              </label>
              <select
                id="constituency"
                value={constituency}
                onChange={(e) => setConstituency(e.target.value)}
                required
                className="px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm">
                <option value="">-- Select Constituency --</option>
                {Array.isArray(constituencies) && constituencies.length > 0 ? (
                  constituencies.map((c: any) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))
                ) : (
                  <option value="Independent">Independent</option>
                )}
              </select>
            </div>

            {/* Party Symbol Preview */}
            <div className="flex flex-col space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Party Symbol Preview
              </label>
              <div className="h-[46px] flex items-center space-x-3.5 px-4 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden text-slate-500 text-sm">
                {logoUrl ? (
                  <>
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 p-1 overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={logoUrl}
                        className="w-full h-full object-contain"
                        alt="Party symbol"
                      />
                    </div>
                    <span className="text-indigo-400 font-mono text-xs truncate max-w-[200px]">
                      {logoUrl}
                    </span>
                  </>
                ) : (
                  <span>Symbol URL will automatically load from party database.</span>
                )}
              </div>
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

          <div className="pt-4 border-t border-slate-855 flex justify-end space-x-3">
            <button
              type="button"
              onClick={clearForm}
              className="px-6 py-3 rounded-xl border border-slate-800 hover:bg-slate-900 font-semibold text-sm transition-all">
              Reset Form
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/25 flex items-center space-x-2">
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{editMode ? "Update Candidate" : "Add Candidate"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
