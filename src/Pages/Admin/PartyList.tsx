import React, { useEffect, useState } from "react";
import { partyApi, uploadApi } from "@/services/api/votingApi";
import { toast } from "sonner";

interface Party {
  id?: number;
  name: string;
  logoUrl: string;
}

export default function PartyList() {
  const [parties, setParties] = useState<Party[]>([]);
  const [newPartyName, setNewPartyName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    loadParties();
  }, []);

  const loadParties = async () => {
    setIsLoading(true);
    try {
      const response = await partyApi.getParties();
      setParties(response.data || []);
    } catch (err: any) {
      console.error("Failed to load parties:", err);
      toast.error("Failed to load parties list.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleEdit = (party: Party) => {
    setEditMode(true);
    setSelectedId(party.id!);
    setNewPartyName(party.name);
    setSelectedFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setSelectedId(null);
    setNewPartyName("");
    setSelectedFile(null);
  };

  /**
   * Presign URL upload flow:
   * 1. Request a presigned S3 URL from the backend
   * 2. PUT the file directly to S3 using that URL
   * 3. Return the public S3 URL for storing in the DB
   */
  const uploadFileToS3 = async (file: File): Promise<string> => {
    // Step 1 – get presigned URL
    const { data } = await uploadApi.getPresignedUrl("PARTY_SYMBOL", file.type);
    const { url, key } = data;

    // Step 2 – upload directly to S3
    const s3Response = await uploadApi.uploadToS3(url, file);
    if (!s3Response.ok) {
      throw new Error(`S3 upload failed: ${s3Response.status} ${s3Response.statusText}`);
    }

    // Step 3 – return the relative key (e.g. PARTY_SYMBOL/uuid.jpeg)
    return key;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMode) {
      if (!newPartyName.trim() || !selectedFile) {
        toast.warning("Please provide a party name and select an image.");
        return;
      }
    } else {
      if (!newPartyName.trim()) {
        toast.warning("Please provide a party name.");
        return;
      }
    }

    setIsUploading(true);

    try {
      let logoUrl: string | undefined;

      // Upload to S3 if a new file was selected
      if (selectedFile) {
        logoUrl = await uploadFileToS3(selectedFile);
      }

      if (editMode && selectedId) {
        await partyApi.updateParty(selectedId, {
          name: newPartyName.trim(),
          ...(logoUrl && { logoUrl }),
        });
        toast.success("Party updated successfully!");
        handleCancelEdit();
      } else {
        await partyApi.addParty({ name: newPartyName.trim(), logoUrl: logoUrl! });
        toast.success("Party registered successfully!");
        setNewPartyName("");
        setSelectedFile(null);
      }
      loadParties();
    } catch (err: any) {
      console.error("Operation failed:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Operation failed. Check file sizes/format.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this party?")) return;
    try {
      await partyApi.deleteParty(id);
      toast.success("Party deleted successfully.");
      if (selectedId === id) handleCancelEdit();
      loadParties();
    } catch (err: any) {
      console.error("Delete failed:", err);
      toast.error("Failed to delete party.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-900 pb-4">
        <p className="text-xxs text-indigo-400 font-bold uppercase tracking-widest">
          ADMINISTRATION
        </p>
        <h2 className="text-2xl font-extrabold text-white mt-1">
          Manage Political Parties
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          Create and manage registered political parties, including their official
          symbols.
        </p>
      </div>

      {/* Form Card for Add/Edit */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-850 shadow-2xl">
        <div className="border-b border-slate-850 pb-3 mb-5">
          <h3 className="text-base font-bold text-slate-100">
            {editMode ? "Update Party" : "Add New Party"}
          </h3>
          <p className="text-slate-500 text-xs mt-0.5">
            {editMode
              ? "Modify the party details."
              : "Register a new party with its official election symbol."}
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="flex flex-col space-y-2">
            <label
              htmlFor="partyName"
              className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Party Name
            </label>
            <input
              type="text"
              id="partyName"
              value={newPartyName}
              onChange={(e) => setNewPartyName(e.target.value)}
              placeholder="Enter party name..."
              required
              className="px-4 py-2.5 bg-slate-950 border border-slate-855 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
            />
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Symbol Image {editMode ? "(Optional)" : ""}
            </label>
            <div className="relative">
              <input
                type="file"
                id="symbolFile"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute opacity-0 w-0 h-0"
              />
              <label
                htmlFor="symbolFile"
                className="flex items-center space-x-2 px-4 py-2.5 bg-slate-955 border border-dashed border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/40 rounded-xl text-xs text-slate-400 cursor-pointer select-none transition-all">
                <span>📁</span>
                <span className="truncate max-w-[200px]">
                  {selectedFile
                    ? selectedFile.name
                    : editMode
                      ? "Keep current symbol image"
                      : "Choose Symbol Image"}
                </span>
              </label>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={isUploading}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 text-xs flex items-center justify-center space-x-2">
              {isUploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{editMode ? "Update Party" : "Register Party"}</span>
              )}
            </button>
            {editMode && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isUploading}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-350 text-xs font-bold rounded-xl transition-all border border-slate-800">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Parties Table List */}
      <div className="bg-slate-900/40 rounded-3xl border border-slate-850 p-6">
        <div className="border-b border-slate-850 pb-3 mb-5">
          <h3 className="text-base font-bold text-slate-100">Registered Parties</h3>
          <p className="text-slate-500 text-xs mt-0.5">
            List of all political parties currently in the system.
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <span className="w-8 h-8 border-4 border-slate-855 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-550">Loading parties database...</span>
          </div>
        ) : parties.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-850/60 bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 text-xxs font-bold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-3 px-4 w-28">Symbol</th>
                  <th className="py-3 px-4">Party Name</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/40">
                {Array.isArray(parties) &&
                  parties.length > 0 &&
                  parties.map((party: Party) => (
                    <tr
                      key={party.id}
                      className={`transition-colors ${
                        selectedId === party.id
                          ? "bg-indigo-650/5"
                          : "hover:bg-slate-900/20"
                      }`}>
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 p-1.5 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                          <img
                            src={party.logoUrl}
                            alt="Party symbol"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </td>

                      <td className="py-3 px-4 font-bold text-slate-200">{party.name}</td>

                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(party)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xxs font-bold text-indigo-400 hover:text-indigo-300 transition-all">
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(party.id!)}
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
          <div className="text-center py-12 bg-slate-950/20 rounded-2xl border border-slate-850/60">
            <p className="text-slate-500 text-xs">No political parties registered yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
