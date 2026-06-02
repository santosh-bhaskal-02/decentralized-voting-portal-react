import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setLogOut, setHasVoted } from "@/store/slice/auth.slice";
import { voteApi } from "@/services/api/votingApi";
import { Web3Service } from "@/services/web3";
import { toast } from "sonner";

interface Candidate {
  id: number;
  name: string;
  party: string;
  logoUrl: string;
  electionType: string;
}

export default function VotePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<number>(0);
  const [selectedElectionType, setSelectedElectionType] = useState("StateAssembly");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [hasAlreadyVoted, setHasAlreadyVoted] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");

  // Initial authentication & redirection check
  useEffect(() => {
    if (!user) {
      toast.error("Voter not logged in");
      navigate("/login");
      return;
    }

    if (user.hasVoted) {
      navigate("/voter/thankyou");
      return;
    }

    // Load wallet address from local storage if previously stored
    const savedWallet = localStorage.getItem("walletAddress") || "";
    setWalletAddress(savedWallet);

    // Initial candidates load
    loadCandidates(user.voterCardNumber, selectedElectionType);
  }, [user, navigate]);

  // Load Candidates list
  const loadCandidates = async (vNum: string, elecType: string) => {
    setSelectedCandidateId(0);
    setErrorMessage("");
    try {
      const response = await voteApi.getCandidates(vNum, elecType);
      const data = response.data || [];
      const mapped = data.map((c: any) => ({
        id: c.id ?? c.candidateId ?? c.Id,
        name: c.name ?? c.candidateName ?? c.Name,
        party: c.party ?? c.partyName ?? c.Party,
        logoUrl: c.logoUrl ?? c.logoUrl,
        electionType: c.electionType ?? c.ElectionType ?? elecType,
      }));
      setCandidates(mapped);
    } catch (err: any) {
      console.error("Candidate load error", err);
      setErrorMessage("Failed to load candidates");
      toast.error("Failed to load candidates.");
    }
  };

  // Handle Election Type Change
  const handleElectionTypeChange = (elecType: string) => {
    setSelectedElectionType(elecType);
    const voterCardNumber = user?.voterCardNumber || "";
    if (voterCardNumber) {
      loadCandidates(voterCardNumber, elecType);
    }
  };

  // Connect MetaMask Wallet
  const connectWallet = async () => {
    setErrorMessage("");
    const address = await Web3Service.connectWallet();
    if (address) {
      setWalletAddress(address);
      localStorage.setItem("walletAddress", address);
      toast.success("Wallet connected successfully!");
    } else {
      setErrorMessage("Wallet connection was cancelled or failed.");
      toast.error("Wallet connection failed.");
    }
  };

  // Submit Vote
  const castVote = async () => {
    setSuccessMessage("");
    setErrorMessage("");

    const voterCardNumber = user?.voterCardNumber;
    const hasVoted = user?.hasVoted;

    if (!voterCardNumber) {
      setErrorMessage("Voter not logged in");
      toast.error("Voter not logged in");
      navigate("/login");
      return;
    }

    if (hasVoted || hasAlreadyVoted) {
      setErrorMessage("You have already voted");
      toast.warning("You have already voted");
      setHasAlreadyVoted(true);
      return;
    }

    if (!selectedCandidateId) {
      setErrorMessage("Please select a candidate");
      toast.info("Please select a candidate before submitting.");
      return;
    }

    setIsSubmitting(true);
    let blockchainHash = "";

    try {
      // Connect wallet if not already connected
      let currentWallet = walletAddress;
      if (!currentWallet) {
        const connectedAddress = await Web3Service.connectWallet();
        if (connectedAddress) {
          currentWallet = connectedAddress;
          setWalletAddress(connectedAddress);
          localStorage.setItem("walletAddress", connectedAddress);
        }
      }

      if (!currentWallet) {
        setErrorMessage("Please connect MetaMask before voting");
        toast.error("Please connect MetaMask to authorize votecast.");
        setIsSubmitting(false);
        return;
      }

      // Cast vote on Ethereum blockchain
      toast.info("Initiating Blockchain transaction. Confirm in MetaMask.");
      blockchainHash = await Web3Service.castVoteBlockchain(
        selectedCandidateId,
        voterCardNumber,
      );
      toast.success("Blockchain transaction confirmed!");
    } catch (error: any) {
      console.error("Blockchain vote error:", error);
      const reason = error || "Blockchain vote failed";
      setErrorMessage(reason);
      toast.error(reason);
      setIsSubmitting(false);
      return;
    }

    // Call backend API to record the vote
    try {
      const response = await voteApi.castVote({
        voterCardNumber,
        candidateId: selectedCandidateId,
      });

      const data = response.data;
      setSuccessMessage(data.message || "Vote submitted successfully");
      toast.success(data.message || "Vote submitted successfully!");
      setHasAlreadyVoted(true);

      if (blockchainHash) {
        localStorage.setItem("lastVoteHash", blockchainHash);
        localStorage.setItem("decentralizedHash", blockchainHash);
      } else if (data.hash) {
        localStorage.setItem("lastVoteHash", data.hash);
      }

      dispatch(setHasVoted());

      setTimeout(() => {
        setIsSubmitting(false);
        navigate("/voter/thankyou");
      }, 1000);
    } catch (error: any) {
      setIsSubmitting(false);
      const msg =
        error?.response?.data?.message ||
        error?.response?.data ||
        error?.message ||
        "Failed to submit vote";
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleLogout = () => {
    dispatch(setLogOut());
    toast.success("Logged out successfully.");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />

      {/* Navbar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/20">
              OVS
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight">
                Online Voting System
              </h3>
              <p className="text-slate-500 text-xxs sm:text-xs">
                Smart Secure Election Portal
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center">
            <div className="flex items-center space-x-2 px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <span>Voting Session Active</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {walletAddress ? (
              <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-xl text-xs">
                <span>🔗</span>
                <span className="font-mono">
                  {walletAddress.substring(0, 6)}...{walletAddress.substring(38)}
                </span>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md">
                Connect MetaMask
              </button>
            )}

            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-xl border border-slate-800 hover:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-all flex items-center space-x-1">
              <span>⎋</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Layout Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10">
        {/* Info Sidebar panel */}
        <section className="lg:col-span-4 flex flex-col space-y-6">
          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-850 space-y-4">
            <span className="text-xxs font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20 inline-block">
              ONLINE VOTING PORTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Cast Your Vote with Confidence
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Review all candidates carefully and submit your vote in a secure digital
              environment. Your vote can be submitted only once, ensuring fairness,
              transparency, and integrity in the election process.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="bg-slate-900/40 p-4.5 rounded-2xl border border-slate-850 flex items-center space-x-3.5">
              <div className="text-xl">🗳️</div>
              <div>
                <p className="text-xxs text-slate-500 uppercase tracking-wider">
                  Available Candidates
                </p>
                <strong className="text-sm text-slate-200">
                  {candidates.length} Registered
                </strong>
              </div>
            </div>

            <div className="bg-slate-900/40 p-4.5 rounded-2xl border border-slate-850 flex items-center space-x-3.5">
              <div className="text-xl">🔐</div>
              <div>
                <p className="text-xxs text-slate-500 uppercase tracking-wider">
                  Security Status
                </p>
                <strong className="text-sm text-slate-200">Encrypted Voting</strong>
              </div>
            </div>

            <div className="bg-slate-900/40 p-4.5 rounded-2xl border border-slate-850 flex items-center space-x-3.5">
              <div className="text-xl">✅</div>
              <div>
                <p className="text-xxs text-slate-500 uppercase tracking-wider">
                  Vote Rule
                </p>
                <strong className="text-sm text-slate-200">One Voter, One Vote</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Voting ballot selection panel */}
        <section className="lg:col-span-8 bg-slate-900/40 p-6 sm:p-8 rounded-3xl border border-slate-850 space-y-6">
          <div className="border-b border-slate-850 pb-4">
            <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">
              BALLOT SELECTION
            </p>
            <h2 className="text-2xl font-bold text-white mt-1">Choose Your Candidate</h2>
            <p className="text-slate-400 text-xs mt-1">
              Select one candidate and submit your vote securely.
            </p>
          </div>

          {/* Election Type Dropdown */}
          <div className="flex flex-col space-y-2">
            <label htmlFor="electionType" className="text-sm font-medium text-slate-300">
              Election Type
            </label>
            <select
              id="electionType"
              value={selectedElectionType}
              onChange={(e) => handleElectionTypeChange(e.target.value)}
              className="px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all max-w-xs">
              <option value="StateAssembly">State Assembly</option>
              <option value="NationalAssembly">National Assembly</option>
            </select>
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

          {!hasAlreadyVoted ? (
            <div className="space-y-6">
              {candidates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {candidates.map((candidate) => (
                    <label
                      key={candidate.id}
                      className={`relative flex flex-col justify-between p-5 rounded-2xl border cursor-pointer select-none transition-all duration-200 ${
                        selectedCandidateId === candidate.id
                          ? "bg-indigo-600/10 border-indigo-500 shadow-lg shadow-indigo-500/5"
                          : "bg-slate-950/60 border-slate-850 hover:bg-slate-900/60 hover:border-slate-800"
                      }`}>
                      <input
                        type="radio"
                        name="candidate"
                        value={candidate.id}
                        checked={selectedCandidateId === candidate.id}
                        onChange={() => setSelectedCandidateId(candidate.id)}
                        className="sr-only"
                      />

                      <div className="flex justify-between items-start">
                        <div className="w-14 h-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden shadow-inner">
                          {candidate.logoUrl ? (
                            <img
                              src={candidate.logoUrl}
                              className="w-full h-full object-contain p-2"
                              alt="Party symbol"
                            />
                          ) : (
                            <span className="text-xl font-bold text-indigo-400">
                              {(candidate.name || "?").charAt(0)}
                            </span>
                          )}
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-xxs font-semibold border ${
                            selectedCandidateId === candidate.id
                              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
                              : "bg-slate-900 text-slate-500 border-slate-800"
                          }`}>
                          {selectedCandidateId === candidate.id
                            ? "Selected"
                            : "Available"}
                        </span>
                      </div>

                      <div className="mt-4.5 space-y-1">
                        <h3 className="font-bold text-lg text-slate-100 leading-snug">
                          {candidate.name}
                        </h3>
                        <p className="text-indigo-400 text-xs font-semibold">
                          {candidate.party}
                        </p>
                        <p className="text-slate-500 text-xxs tracking-wider">
                          {candidate.electionType === "NationalAssembly"
                            ? "National Assembly"
                            : "State Assembly"}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-slate-900 pt-3 flex items-center justify-between text-xs font-medium">
                        <span
                          className={
                            selectedCandidateId === candidate.id
                              ? "text-indigo-400"
                              : "text-slate-500"
                          }>
                          {selectedCandidateId === candidate.id
                            ? "Ready to Vote"
                            : "Choose Candidate"}
                        </span>
                        <span className="text-xs">
                          {selectedCandidateId === candidate.id ? "🗳️" : "⚪"}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-slate-850">
                  <div className="text-4xl mb-3">📭</div>
                  <h3 className="font-semibold text-lg">No Candidates Available</h3>
                  <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                    There are currently no candidates available for this selection. Try
                    changing the election type dropdown.
                  </p>
                </div>
              )}

              {candidates.length > 0 && (
                <div className="pt-4 flex justify-end">
                  <button
                    onClick={castVote}
                    disabled={isSubmitting}
                    className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/25 flex items-center space-x-2">
                    {isSubmitting ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        <span>Submitting Ballot...</span>
                      </>
                    ) : (
                      <span>Submit Vote</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-950/60 rounded-3xl border border-slate-850 flex flex-col items-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-3xl font-bold shadow-inner">
                ✔
              </div>
              <h3 className="text-2xl font-bold text-white">
                Vote Submitted Successfully
              </h3>
              <p className="text-slate-400 text-sm max-w-md">
                Thank you for participating in the election. Your vote has already been
                securely compiled and written to the blockchain ledger.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
