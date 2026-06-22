import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';
import { 
  Brain, 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  Network, 
  Activity, 
  ShieldCheck, 
  Settings,
  Bell,
  Search,
  Zap
} from 'lucide-react';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/dashboard/copilot', label: 'AI Copilot', icon: MessageSquare },
    { path: '/dashboard/documents', label: 'Documents', icon: FileText },
    { path: '/dashboard/graph', label: 'Knowledge Graph', icon: Network },
    { path: '/dashboard/rca', label: 'RCA Agent', icon: Activity },
    { path: '/dashboard/compliance', label: 'Compliance Center', icon: ShieldCheck },
    { path: '/dashboard/assets', label: 'Asset Intelligence', icon: Zap },
  ];

  return (
    <div className="flex h-screen bg-[#020617] text-[#F8FAFC] font-sans overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#1E293B] bg-[#020617] flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-[#1E293B]">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#3B82F6] flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-[#F8FAFC]">IndustrialBrain</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#3B82F6]/10 text-[#3B82F6]' 
                    : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC]'
                }`}
              >
                <item.icon className="w-[18px] h-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Nav */}
        <div className="p-3 border-t border-[#1E293B]">
          <Link
            to="/dashboard/settings"
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
              location.pathname === '/dashboard/settings'
                ? 'bg-[#3B82F6]/10 text-[#3B82F6]'
                : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC]'
            }`}
          >
            <Settings className="w-[18px] h-[18px]" />
            Settings
          </Link>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col">
        
        {/* Topbar */}
        <header className="h-16 border-b border-[#1E293B] bg-[#020617] flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 w-96">
            <div className="relative w-full">
              <Search className="w-[18px] h-[18px] text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search across the operational brain..." 
                className="w-full bg-[#0F172A] border border-[#1E293B] rounded-lg py-1.5 pl-10 pr-4 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors placeholder:text-[#64748B]"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors rounded-lg hover:bg-[#1E293B]">
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#EF4444] rounded-full border-2 border-[#020617]"></span>
            </button>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="w-8 h-8 rounded-full bg-[#1E293B] border border-[#334155] flex items-center justify-center text-[13px] font-medium text-[#F8FAFC] hover:border-[#3B82F6] transition-colors"
              title={user?.name || 'Account'}
            >
              {getInitials(user?.name)}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-8 bg-[#020617]">
          <div className="max-w-7xl mx-auto h-full">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
}
