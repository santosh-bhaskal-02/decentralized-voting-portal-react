import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

// Auth Pages
import Login from "@/Pages/Auth/Login";
import Register from "@/Pages/Auth/Register";

// Voter Pages
import VoterDashboard from "@/Pages/Voter/VoterDashboard";
import VotePage from "@/Pages/Voter/VotePage";
import ThankYou from "@/Pages/Voter/ThankYou";

// Admin Pages
import AdminLayout from "@/Pages/Admin/AdminLayout";
import AdminDashboard from "@/Pages/Admin/AdminDashboard";
import AddCandidate from "@/Pages/Admin/AddCandidate";
import CandidateList from "@/Pages/Admin/CandidateList";
import Results from "@/Pages/Admin/Results";
import VotersList from "@/Pages/Admin/VotersList";
import VoterDataset from "@/Pages/Admin/VoterDataset";
import PendingVoters from "@/Pages/Admin/PendingVoters";
import PartyList from "@/Pages/Admin/PartyList";
import ConstituencyList from "@/Pages/Admin/ConstituencyList";
import BoothList from "@/Pages/Admin/BoothList";
import BlockchainAudit from "@/Pages/Admin/BlockchainAudit";

// Route Guard
import ProtectedRoutes from "./Protectoutes";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Console Access */}
        <Route element={<ProtectedRoutes />}>
          
          {/* Voter Paths */}
          <Route path="/voter/dashboard" element={<VoterDashboard />} />
          <Route path="/voter/vote" element={<VotePage />} />
          <Route path="/voter/thankyou" element={<ThankYou />} />

          {/* Admin Nested Paths */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="add-candidate" element={<AddCandidate />} />
            <Route path="candidate-list" element={<CandidateList />} />
            <Route path="results" element={<Results />} />
            <Route path="voters-list" element={<VotersList />} />
            <Route path="voter-dataset" element={<VoterDataset />} />
            <Route path="pending-voters" element={<PendingVoters />} />
            <Route path="manage-parties" element={<PartyList />} />
            <Route path="manage-constituencies" element={<ConstituencyList />} />
            <Route path="manage-booths" element={<BoothList />} />
            <Route path="blockchain-audit" element={<BlockchainAudit />} />
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Home Redirection depending on user role */}
          <Route path="/" element={<HomeRedirect />} />

        </Route>

        {/* Fallback Redirection */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <Toaster richColors position="top-right" closeButton />
    </BrowserRouter>
  );
};

// Simple helper component to route "/" depending on role
import { useSelector } from "react-redux";
const HomeRedirect = () => {
  const user = useSelector((state: any) => state.auth.user);
  if (user?.role?.toLowerCase() === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/voter/dashboard" replace />;
};

export default AppRoutes;
