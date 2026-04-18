import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  User, 
  LayoutDashboard, 
  Calendar, 
  DoorOpen, 
  PieChart, 
  Settings,
  Bell,
  CheckCircle,
  Users,
  ShieldCheck,
  History,
  Home,
  CalendarRange,
  Search,
  Layers,
  Hotel,
  BedDouble,
  ReceiptText,
  Sparkles
} from 'lucide-react';

const AppLayout = ({ children, title = 'Dashboard' }) => {
  const { user, logout, isAdmin, isGuest } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/app/dashboard', icon: <Home size={20} />, label: 'Dashboard' },
    { to: '/app/calendar', icon: <CalendarRange size={20} />, label: 'Calendar' },
    { to: '/app/rooms', icon: <Search size={20} />, label: 'Find Room' },
    { to: '/app/bookings', icon: <Layers size={20} />, label: 'My Bookings' },
  ];

  const adminItems = [
    { to: '/app/admin/approvals',     icon: <CheckCircle size={20} />, label: 'Approvals' },
    { to: '/app/admin/rooms',         icon: <Layers size={20} />,      label: 'Room Inventory' },
    { to: '/app/admin/accommodation', icon: <Hotel size={20} />,        label: 'Accommodation' },
    { to: '/app/admin/users',         icon: <Users size={20} />,        label: 'User Directory' },
    { to: '/app/admin/reports',       icon: <PieChart size={20} />,     label: 'Reports' },
    { to: '/app/admin/audit',         icon: <History size={20} />,      label: 'Audit Logs' },
  ];

  const guestItems = [
    { to: '/app/guest/portal',     icon: <Home size={20} />,         label: 'My Stay' },
    { to: '/app/guest/amenities',  icon: <Sparkles size={20} />,     label: 'Amenities' },
    { to: '/app/guest/bill',       icon: <ReceiptText size={20} />,  label: 'My Bill' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-8">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-900/20">
              <DoorOpen size={24} />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-slate-900 leading-none">RBS Portal</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Workspace</span>
            </div>
          </div>
        </div>

        <div className="flex-1 px-4 space-y-8 overflow-y-auto pb-8">
          <div>
            <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Main Menu</p>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <SidebarItem key={item.to} {...item} />
              ))}
            </nav>
          </div>

          {isAdmin && (
            <div>
              <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Administration</p>
              <nav className="space-y-1">
                {adminItems.map((item) => (
                  <SidebarItem key={item.to} {...item} />
                ))}
              </nav>
            </div>
          )}

          {isGuest && (
            <div>
              <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">My Stay</p>
              <nav className="space-y-1">
                {guestItems.map((item) => (
                  <SidebarItem key={item.to} {...item} />
                ))}
              </nav>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3.5 text-slate-500 hover:text-red-600 hover:bg-white rounded-2xl transition-all font-semibold group border border-transparent hover:border-red-100 shadow-sm hover:shadow-red-500/5"
          >
            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-red-50 transition-colors">
              <LogOut size={18} />
            </div>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-200">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary-500 border-2 border-white rounded-full"></span>
            </button>

            <div className="h-8 w-[1px] bg-slate-200"></div>

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none mb-1">{user?.name || 'User'}</p>
                <div className="flex items-center justify-end gap-1.5">
                  {isAdmin && <ShieldCheck size={12} className="text-primary-600" />}
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter capitalize">{user?.role || 'Member'}</p>
                </div>
              </div>
              <div className="w-11 h-11 bg-slate-900 rounded-2xl flex items-center justify-center text-white border-2 border-slate-100 shadow-sm relative overflow-hidden group">
                 <User size={22} className="group-hover:scale-110 transition-transform" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Container */}
        <main className="flex-1 overflow-y-auto p-8 lg:p-10 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const SidebarItem = ({ to, icon, label }) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => `
      flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-semibold border-2
      ${isActive 
        ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20' 
        : 'text-slate-500 hover:text-slate-900 bg-transparent border-transparent hover:bg-slate-50 hover:border-slate-100'
      }
    `}
  >
    <span className="shrink-0">{icon}</span>
    <span className="truncate">{label}</span>
  </NavLink>
);

export default AppLayout;
