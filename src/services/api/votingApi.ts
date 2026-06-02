import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5249/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

import { authStore } from "@/store/auth.store";

// Request interceptor to add token if it exists
api.interceptors.request.use(
  (config) => {
    const token = (authStore.getState() as any).auth?.user?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export const authApi = {
  login: (data: any) => api.post("/Auth/login", data),
  register: (data: any) => api.post("/Auth/register", data),
  fetchByAadhaar: (aadhaarNumber: string) =>
    api.get(`/Auth/fetch-by-aadhaar/${aadhaarNumber}`),
};

export const adminApi = {
  getAllVoters: () => api.get("/Admin/voters"),
  addVoter: (data: any) => api.post("/Admin/add-voter", data),
  getPendingRegistrations: () => api.get("/Admin/pending-registrations"),
  approveVoter: (id: number) => api.post(`/Admin/approve-voter/${id}`),
  rejectVoter: (id: number) => api.post(`/Admin/reject-voter/${id}`),
  deleteVoter: (id: number) => api.delete(`/Admin/delete-voter/${id}`),
  getDashboardStats: () => api.get("/Admin/Dashboard/stats"),
  getResults: () => api.get("/Admin/results"),
  addCandidate: (data: any) => api.post("/Admin/add-candidate", data),
  updateCandidate: (id: number, data: any) =>
    api.put(`/Admin/update-candidate/${id}`, data),
  getCandidates: () => api.get("/Admin/candidates"),
  deleteCandidate: (id: number) => api.delete(`/Admin/delete-candidate/${id}`),
  addDatasetVoter: (data: any) => api.post("/Admin/add-dataset-voter", data),
  getDatasetVoters: () => api.get("/Admin/dataset-voters"),
  importDataset: (records: any[]) => api.post("/Admin/import-dataset", records),
  resetElection: () => api.post("/Admin/reset-election"),
};

export const constituencyApi = {
  getConstituencies: () => api.get("/Constituency"),
  addConstituency: (data: any) => api.post("/Constituency/add", data),
  updateConstituency: (id: number, data: any) => api.put(`/Constituency/${id}`, data),
  deleteConstituency: (id: number) => api.delete(`/Constituency/${id}`),
};

export const pollingBoothApi = {
  getBooths: () => api.get("/PollingBooth"),
  getBoothsByConstituency: (constituencyId: number) =>
    api.get(`/PollingBooth/by-constituency/${constituencyId}`),
  addBooth: (data: any) => api.post("/PollingBooth/add", data),
  updateBooth: (id: number, data: any) => api.put(`/PollingBooth/${id}`, data),
  deleteBooth: (id: number) => api.delete(`/PollingBooth/${id}`),
};

export const partyApi = {
  getParties: () => api.get("/party"),
  addParty: (data: { name: string; logoUrl: string }) => api.post("/party", data),
  updateParty: (id: number, data: { name: string; logoUrl?: string }) =>
    api.put(`/party/${id}`, data),
  deleteParty: (id: number) => api.delete(`/party/${id}`),
};

export const voteApi = {
  getResults: () => api.get("/Vote/results"),
  getCandidates: (voterCardNumber: string, electionType: string = "StateAssembly") =>
    api.get(`/Vote/candidates`, {
      params: { voterCardNumber, electionType },
    }),
  castVote: (data: any) => api.post("/Vote/cast-vote", data),
  getAuditTrail: () => api.get("/Vote/audit-trail"),
  verifyBlockchain: () => api.get("/Vote/verify-blockchain"),
};

export const chatApi = {
  sendMessage: (message: string) => api.post("/chat/ask", { message }),
};

export const uploadApi = {
  /** Get a presigned S3 URL from the backend */
  getPresignedUrl: (folder: string, fileType: string) =>
    api.get<{ url: string; key: string; publicUrl: string }>("/upload/presign-url", {
      params: { folder, fileType },
    }),

  /** Upload a file directly to S3 using the presigned URL */
  uploadToS3: (presignedUrl: string, file: File) =>
    fetch(presignedUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    }),
};

export default api;
