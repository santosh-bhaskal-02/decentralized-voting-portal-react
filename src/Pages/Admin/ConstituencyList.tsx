import React, { useEffect, useState } from 'react';
import { constituencyApi } from '@/services/api/votingApi';
import { toast } from 'sonner';

interface Constituency {
  id?: number;
  name: string;
}

export default function ConstituencyList() {
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);
  const [newName, setNewName] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadConstituencies = async () => {
    setIsLoading(true);
    try {
      const response = await constituencyApi.getConstituencies();
      setConstituencies(response.data || []);
    } catch (err: any) {
      console.error('Failed to load constituencies:', err);
      toast.error('Failed to load constituency data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConstituencies();
  }, []);

  const handleEdit = (item: Constituency) => {
    setEditMode(true);
    setSelectedId(item.id!);
    setNewName(item.name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setSelectedId(null);
    setNewName('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.warning('Please enter a constituency name.');
      return;
    }

    try {
      if (editMode && selectedId) {
        await constituencyApi.updateConstituency(selectedId, { id: selectedId, name: newName.trim() });
        toast.success('Constituency updated successfully!');
        handleCancelEdit();
      } else {
        await constituencyApi.addConstituency({ name: newName.trim() });
        toast.success('Constituency added successfully!');
        setNewName('');
      }
      loadConstituencies();
    } catch (err: any) {
      console.error('Failed to save constituency:', err);
      toast.error(err?.response?.data?.message || 'Failed to save constituency.');
    }
  };

  const handleDelete = async (id: number) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this constituency? This might affect assigned candidates and booths.'
    );
    if (!confirmDelete) return;

    try {
      await constituencyApi.deleteConstituency(id);
      toast.success('Constituency deleted successfully.');
      if (selectedId === id) handleCancelEdit();
      loadConstituencies();
    } catch (err: any) {
      console.error('Failed to delete constituency:', err);
      toast.error('Failed to delete constituency.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-4">
        <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">ADMINISTRATION</p>
        <h2 className="text-2xl font-extrabold text-white mt-1">Manage Constituencies</h2>
        <p className="text-slate-500 text-xs mt-1">
          Define and manage electoral boundaries and voting districts (Wards).
        </p>
      </div>

      {/* Form Card for Add/Edit */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-850 shadow-2xl">
        <div className="border-b border-slate-850 pb-3 mb-5">
          <h3 className="text-base font-bold text-slate-100">{editMode ? 'Update Constituency' : 'Add New Constituency'}</h3>
          <p className="text-slate-500 text-xs mt-0.5">
            {editMode ? 'Modify the details of the selected district.' : 'Create a new district or ward for the election system.'}
          </p>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
          
          <div className="sm:col-span-2 flex flex-col space-y-2">
            <label htmlFor="constName" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Constituency Name
            </label>
            <input
              type="text"
              id="constName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter constituency/ward name..."
              required
              className="px-4 py-2.5 bg-slate-955 border border-slate-855 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 text-xs flex items-center justify-center space-x-2"
            >
              <span>{editMode ? '💾' : '➕'}</span>
              <span>{editMode ? 'Update' : 'Add'} Constituency</span>
            </button>
            {editMode && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-350 text-xs font-bold rounded-xl transition-all border border-slate-800"
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      {/* Constituencies Table List */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 p-6">
        <div className="border-b border-slate-850 pb-3 mb-5">
          <h3 className="text-base font-bold text-slate-100">Registered Districts</h3>
          <p className="text-slate-500 text-xs mt-0.5">List of all voting areas currently configured.</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading districts database...</span>
          </div>
        ) : constituencies.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4 w-28">ID</th>
                  <th className="py-3 px-4">Constituency Name</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {constituencies.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      selectedId === item.id ? 'bg-indigo-650/5' : 'hover:bg-slate-900/20'
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-450 font-bold text-xxs">
                        {item.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">{item.name}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-855 border border-slate-800 rounded-lg text-xxs font-bold text-indigo-400 hover:text-indigo-300 transition-all"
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
          <div className="text-center py-12 bg-slate-950/20 rounded-2xl border border-slate-850/60">
            <p className="text-slate-500 text-xs">No constituencies registered yet.</p>
          </div>
        )}
      </div>

    </div>
  );
}
