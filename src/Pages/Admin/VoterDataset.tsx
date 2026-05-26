import React, { useEffect, useState } from 'react';
import { adminApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface DatasetVoter {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  dob: string | null;
  aadhaarNumber: string;
  voterCardNumber: string;
}

export default function VoterDataset() {
  const [dataset, setDataset] = useState<DatasetVoter[]>([]);
  const [filteredDataset, setFilteredDataset] = useState<DatasetVoter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  // Form State for Single Add
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [dob, setDob] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [voterCardNumber, setVoterCardNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bulk Import state
  const [bulkInput, setBulkInput] = useState('');
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const loadDataset = async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getDatasetVoters();
      setDataset(response.data || []);
    } catch (err: any) {
      console.error('Failed to load dataset:', err);
      toast.error('Failed to load pre-verified voter dataset.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDataset();
  }, []);

  useEffect(() => {
    const text = searchText.toLowerCase().trim();
    if (!text) {
      setFilteredDataset(dataset);
      return;
    }
    const filtered = dataset.filter((v) => {
      const name = (v.fullName || '').toLowerCase();
      const emailVal = (v.email || '').toLowerCase();
      const aadhaar = (v.aadhaarNumber || '').toLowerCase();
      const card = (v.voterCardNumber || '').toLowerCase();
      return name.includes(text) || emailVal.includes(text) || aadhaar.includes(text) || card.includes(text);
    });
    setFilteredDataset(filtered);
  }, [dataset, searchText]);

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !aadhaarNumber || !voterCardNumber) {
      toast.error('Full Name, Aadhaar Number, and Voter Card Number are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await adminApi.addDatasetVoter({
        fullName,
        email,
        mobileNumber,
        dob: dob || null,
        aadhaarNumber,
        voterCardNumber,
      });
      toast.success(response.data?.message || 'Voter added to pre-verified dataset.');
      setFullName('');
      setEmail('');
      setMobileNumber('');
      setDob('');
      setAadhaarNumber('');
      setVoterCardNumber('');
      setShowAddModal(false);
      loadDataset();
    } catch (err: any) {
      console.error('Failed to add voter:', err);
      const msg = err?.response?.data?.message || err?.message || 'Server error';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkInput.trim()) {
      toast.error('Please provide JSON records to import.');
      return;
    }

    let records: any[] = [];
    try {
      records = JSON.parse(bulkInput);
      if (!Array.isArray(records)) {
        throw new Error('Input must be a JSON Array of objects.');
      }
    } catch (err: any) {
      toast.error('Invalid JSON format: ' + err.message);
      return;
    }

    setIsBulkSubmitting(true);
    try {
      const response = await adminApi.importDataset(records);
      toast.success(response.data?.message || `Successfully imported dataset records.`);
      setBulkInput('');
      setShowBulkModal(false);
      loadDataset();
    } catch (err: any) {
      console.error('Bulk import failed:', err);
      const msg = err?.response?.data?.message || err?.message || 'Server error';
      toast.error(msg);
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950/40 rounded-3xl p-6 sm:p-8 border border-slate-850 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">PRE-VERIFIED SYSTEM DATABASE</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Voter Dataset (DatasetN)</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Manage pre-verified Aadhaar registrations. Voters registration requests are validated against this secure dataset before they are approved.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 self-start sm:self-auto">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10"
          >
            ➕ Add Single Record
          </button>
          <button
            onClick={() => setShowBulkModal(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-750 rounded-xl text-xs font-bold transition-all"
          >
            📥 Bulk Import (JSON)
          </button>
        </div>
      </section>

      {/* Main Table view */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 shadow-2xl p-6 space-y-6">
        
        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex-1 w-full max-w-md">
            <label htmlFor="dataset-search" className="sr-only">Search pre-verified voters</label>
            <div className="relative rounded-xl shadow-sm">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 text-sm pointer-events-none">🔍</span>
              <input
                type="text"
                id="dataset-search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by name, email, Aadhaar, or EPIC number..."
                className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
              />
            </div>
          </div>
          <div className="text-xxs text-slate-500 font-bold uppercase tracking-wider bg-slate-950/40 px-3 py-2 rounded-xl border border-slate-850/40">
            Records Found: <span className="text-indigo-400 font-black">{filteredDataset.length}</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-850 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-500">Loading dataset...</span>
          </div>
        ) : filteredDataset.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Aadhaar Number</th>
                  <th className="py-3 px-4">Voter Card (EPIC)</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Mobile</th>
                  <th className="py-3 px-4">DOB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {filteredDataset.map((voter) => (
                  <tr key={voter.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{voter.fullName}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">{voter.aadhaarNumber}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xxs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                        {voter.voterCardNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">{voter.email || 'N/A'}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">{voter.mobileNumber || 'N/A'}</td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {voter.dob ? new Date(voter.dob).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-950/20 rounded-2xl border border-slate-850/60 flex flex-col items-center justify-center space-y-3">
            <div className="text-4xl">📁</div>
            <h4 className="font-semibold text-slate-400 text-sm">No dataset entries found</h4>
            <p className="text-slate-500 text-xxs mt-0.5">Please add or import pre-verified records to start validation.</p>
          </div>
        )}

      </div>

      {/* Add Single Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white">Add Pre-Verified Voter</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white transition-colors text-lg">✕</button>
            </div>
            <form onSubmit={handleAddSingle} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">Aadhaar Number</label>
                  <input
                    type="text"
                    required
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value)}
                    placeholder="e.g. 1234-5678-9012"
                    className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-650 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">Voter Card Number (EPIC)</label>
                  <input
                    type="text"
                    required
                    value={voterCardNumber}
                    onChange={(e) => setVoterCardNumber(e.target.value)}
                    placeholder="e.g. ABC1234567"
                    className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-650 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. rahul@example.com"
                    className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">Mobile Number</label>
                  <input
                    type="text"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-650 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-750 hover:bg-slate-800 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Adding...' : 'Add Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowBulkModal(false)} />
          <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-xl shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white">Bulk Import Voter Dataset</h2>
              <button onClick={() => setShowBulkModal(false)} className="text-slate-400 hover:text-white transition-colors text-lg">✕</button>
            </div>
            <form onSubmit={handleBulkImport} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xxs font-bold uppercase tracking-wider text-slate-450">JSON Voter List</label>
                <p className="text-[10px] text-slate-500">Provide an array of voter entries matching the schema. Example format:</p>
                <pre className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-[10px] text-slate-400 font-mono max-h-32 overflow-y-auto">
{`[
  {
    "fullName": "Rahul Sharma",
    "aadhaarNumber": "1234-5678-9012",
    "voterCardNumber": "ABC1234567",
    "email": "rahul@example.com",
    "mobileNumber": "9876543210",
    "dob": "1990-01-01"
  }
]`}
                </pre>
                <textarea
                  required
                  rows={8}
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  placeholder="Paste JSON array here..."
                  className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 border border-slate-750 hover:bg-slate-800 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all disabled:opacity-50"
                >
                  {isBulkSubmitting ? 'Importing...' : 'Import Records'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
