import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setLogOut } from '@/store/slice/auth.slice';
import { toast } from 'sonner';

export default function AdminLayout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?');
    if (confirmLogout) {
      dispatch(setLogOut());
      toast.success('Logged out successfully.');
      navigate('/login');
    }
  };

  const navLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/admin/add-candidate', label: 'Add Candidate', icon: '👤' },
    { to: '/admin/candidate-list', label: 'Candidate List', icon: '📋' },
    { to: '/admin/results', label: 'Results', icon: '🏆' },
    { to: '/admin/voters-list', label: 'Voters List', icon: '👥' },
    { to: '/admin/voter-dataset', label: 'Voter Dataset', icon: '💾' },
    { to: '/admin/pending-voters', label: 'Pending Approvals', icon: '⏳' },
    { to: '/admin/manage-parties', label: 'Manage Parties', icon: '🏛️' },
    { to: '/admin/manage-constituencies', label: 'Manage Constituencies', icon: '🗺️' },
    { to: '/admin/manage-booths', label: 'Manage Polling Booths', icon: '🗳️' },
    { to: '/admin/blockchain-audit', label: 'Blockchain Audit', icon: '🔍' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 border-r border-slate-850 shrink-0 sticky top-0 h-screen">
        {/* Brand */}
        <div className="p-6 border-b border-slate-850 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-base shadow-md shadow-indigo-500/20">
            OVS
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-wide">Online Voting</h2>
            <p className="text-slate-500 text-xxs uppercase tracking-widest font-semibold">Admin Panel</p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-xxs font-bold text-slate-500 uppercase tracking-widest mb-3">Management</p>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:bg-slate-850 hover:text-white'
                }`
              }
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Profile Card Footer */}
        <div className="p-4 border-t border-slate-850 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold border border-slate-700">
              A
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Admin</h4>
              <p className="text-xxs text-slate-500">System Manager</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-slate-800 hover:text-rose-400 transition-colors flex items-center justify-center text-sm"
          >
            ⎋
          </button>
        </div>
      </aside>

      {/* Mobile Drawer (Overlay and Panel) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          
          <aside className="relative flex flex-col w-64 bg-slate-900 h-full border-r border-slate-800 p-5 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-xs">
                  OVS
                </div>
                <h3 className="font-bold text-xs tracking-wide">Admin Panel</h3>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 text-lg">✕</button>
            </div>

            <nav className="flex-1 space-y-1.5 overflow-y-auto">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold border border-slate-700">
                  A
                </div>
                <div>
                  <h4 className="text-xxs font-bold text-slate-200">Admin</h4>
                </div>
              </div>
              <button
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="text-xs font-semibold text-rose-400"
              >
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6 h-16">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-slate-300"
            >
              ☰
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-100 hidden md:block">System Administration</h1>
              <p className="text-xxs text-slate-500 uppercase tracking-widest hidden md:block">Elections and security parameters</p>
              <h1 className="text-base font-bold text-slate-100 md:hidden">OVS Admin</h1>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="bg-slate-900/60 border border-slate-850 px-3.5 py-1.5 rounded-xl hidden sm:flex items-center space-x-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="font-semibold text-slate-300">Admin Dashboard Mode</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-850 text-xs sm:text-sm font-semibold transition-all text-rose-400"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Main Panel Content wrapper */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
