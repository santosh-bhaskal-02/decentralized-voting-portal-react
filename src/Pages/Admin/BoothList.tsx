import React, { useEffect, useState } from 'react';
import { pollingBoothApi, constituencyApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface PollingBooth {
  id?: number;
  name: string;
  constituencyId: number;
  boothNumber?: string;
}

interface Constituency {
  id?: number;
  name: string;
}

export default function BoothList() {
  const [booths, setBooths] = useState<PollingBooth[]>([]);
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);
  
  const [selectedConstituencyId, setSelectedConstituencyId] = useState<number | ''>('');
  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState('');

  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConstituencies();
    loadBooths();
  }, []);

  const loadConstituencies = async () => {
    try {
      const response = await constituencyApi.getConstituencies();
      setConstituencies(response.data || []);
    } catch (err: any) {
      console.error('Failed to load constituencies:', err);
    }
  };

  const loadBooths = async () => {
    setIsLoading(true);
    try {
      const response = await pollingBoothApi.getBooths();
      setBooths(response.data || []);
    } catch (err: any) {
      console.error('Failed to load booths:', err);
      toast.error('Failed to load polling booths list.');
    } finally {
      setIsLoading(false);
    }
  };

  const getConstituencyName = (id: number) => {
    return constituencies.find(c => c.id === id)?.name || 'Unknown';
  };

  const handleEdit = (item: PollingBooth) => {
    setEditMode(true);
    setSelectedId(item.id!);
    setSelectedConstituencyId(item.constituencyId);
    setNewName(item.name);
    setNewNumber(item.boothNumber || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setSelectedId(null);
    setSelectedConstituencyId('');
    setNewName('');
    setNewNumber('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConstituencyId || !newName.trim()) {
      toast.warning('Please select a constituency and provide a booth name.');
      return;
    }

    const boothData = {
      name: newName.trim(),
      constituencyId: Number(selectedConstituencyId),
      boothNumber: newNumber.trim()
    };

    try {
      if (editMode && selectedId) {
        await pollingBoothApi.updateBooth(selectedId, { id: selectedId, ...boothData });
        toast.success('Polling booth updated successfully!');
        handleCancelEdit();
      } else {
        await pollingBoothApi.addBooth(boothData);
        toast.success('Polling booth registered successfully!');
        setNewName('');
        setNewNumber('');
        setSelectedConstituencyId('');
      }
      loadBooths();
    } catch (err: any) {
      console.error('Failed to save booth:', err);
      toast.error(err?.response?.data?.message || 'Failed to save polling booth.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this polling booth?')) return;
    try {
      await pollingBoothApi.deleteBooth(id);
      toast.success('Polling booth deleted successfully.');
      if (selectedId === id) handleCancelEdit();
      loadBooths();
    } catch (err: any) {
      console.error('Failed to delete booth:', err);
      toast.error('Failed to delete polling booth.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-4">
        <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">ADMINISTRATION</p>
        <h2 className="text-2xl font-extrabold text-white mt-1">Manage Polling Booths</h2>
        <p className="text-slate-500 text-xs mt-1">
          Configure and assign physical polling locations to specific constituencies.
        </p>
      </div>

      {/* Form Card for Add/Edit */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-850 shadow-2xl">
        <div className="border-b border-slate-850 pb-3 mb-5">
          <h3 className="text-base font-bold text-slate-100">{editMode ? 'Update Polling Booth' : 'Add New Polling Booth'}</h3>
          <p className="text-slate-500 text-xs mt-0.5">
            {editMode ? 'Modify the polling booth details.' : 'Register a new voting location and assign its booth number.'}
          </p>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          
          {/* Constituency select */}
          <div className="flex flex-col space-y-2">
            <label htmlFor="constituencySelect" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Constituency
            </label>
            <select
              id="constituencySelect"
              value={selectedConstituencyId}
              onChange={(e) => setSelectedConstituencyId(e.target.value ? Number(e.target.value) : '')}
              required
              className="px-4 py-2.5 bg-slate-950 border border-slate-855 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            >
              <option value="">-- Choose Constituency --</option>
              {constituencies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location / Name */}
          <div className="flex flex-col space-y-2 md:col-span-2">
            <label htmlFor="boothName" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Booth Name / Location
            </label>
            <input
              type="text"
              id="boothName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Govt Primary School..."
              required
              className="px-4 py-2.5 bg-slate-955 border border-slate-855 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            />
          </div>

          {/* Booth Number */}
          <div className="flex flex-col space-y-2">
            <label htmlFor="boothNo" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Booth Number
            </label>
            <input
              type="text"
              id="boothNo"
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
              placeholder="e.g. 101-A"
              className="px-4 py-2.5 bg-slate-955 border border-slate-855 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            />
          </div>

          <div className="flex space-x-3 md:col-span-4 justify-end border-t border-slate-850 pt-4 mt-2 w-full">
            <button
              type="submit"
              className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 text-xs flex items-center justify-center space-x-2"
            >
              <span>{editMode ? '💾' : '➕'}</span>
              <span>{editMode ? 'Update' : 'Add'} Booth</span>
            </button>
            {editMode && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="py-2.5 px-6 bg-slate-800 hover:bg-slate-750 text-slate-350 text-xs font-bold rounded-xl transition-all border border-slate-800"
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      {/* Booths Table List */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 p-6">
        <div className="border-b border-slate-850 pb-3 mb-5">
          <h3 className="text-base font-bold text-slate-100">Registered Booths</h3>
          <p className="text-slate-500 text-xs mt-0.5">List of all polling stations currently in the database.</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading booths database...</span>
          </div>
        ) : booths.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4 w-52">Constituency</th>
                  <th className="py-3 px-4 w-40">Booth No.</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {booths.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      selectedId === item.id ? 'bg-indigo-650/5' : 'hover:bg-slate-900/20'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-md text-xxs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {getConstituencyName(item.constituencyId)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-350 font-bold text-xxs">
                        {item.boothNumber || 'N/A'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-200">{item.name}</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xxs font-bold text-indigo-400 hover:text-indigo-300 transition-all"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id!)}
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
          <div className="text-center py-12 bg-slate-955/20 rounded-2xl border border-slate-850/60">
            <p className="text-slate-500 text-xs">No polling booths registered yet.</p>
          </div>
        )}
      </div>

    </div>
  );
}
