import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Calendar, DoorOpen, ArrowUpRight, Clock, CheckCircle2 } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Welcome Section */}
      <section className="relative overflow-hidden bg-slate-900 rounded-[32px] p-10 lg:p-12 text-white shadow-2xl shadow-slate-900/20">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4">
            Greeting, {user?.name.split(' ')[0] || 'User'}! 
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-8">
            Manage your room bookings, check availability, and stay updated with your schedule all in one place.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="bg-white text-slate-900 px-6 py-3 rounded-2xl font-bold hover:bg-slate-100 transition-colors flex items-center gap-2">
              Book a Room <ArrowUpRight size={18} />
            </button>
            <button className="bg-slate-800 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-750 transition-colors border border-slate-700">
              View Schedule
            </button>
          </div>
        </div>
        
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-500/10 to-transparent pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-primary-600/20 rounded-full blur-3xl"></div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Upcoming Bookings" 
          value="3" 
          icon={<Calendar size={24} />}
          description="Next: Conf. Room A at 2 PM"
          trend="+1 from last week"
          color="blue"
        />
        <StatCard 
          title="Pending Approvals" 
          value="1" 
          icon={<Clock size={24} />}
          description="Waiting for admin review"
          trend="Average 4h wait"
          color="orange"
        />
        <StatCard 
          title="Available Rooms" 
          value="12" 
          icon={<DoorOpen size={24} />}
          description="Ready for immediate booking"
          trend="85% occupancy rate"
          color="emerald"
        />
      </div>

      {/* Recent Activity / Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Recent Bookings</h3>
            <button className="text-primary-600 font-bold text-sm hover:underline">View All</button>
          </div>
          
          <div className="space-y-6">
            <ActivityItem 
              title="Meeting Room 302"
              time="Tomorrow, 10:00 AM - 11:30 AM"
              status="Approved"
              statusColor="emerald"
            />
            <ActivityItem 
              title="Creative Studio"
              time="Oct 12, 09:00 AM - 12:00 PM"
              status="Pending"
              statusColor="orange"
            />
            <ActivityItem 
              title="Boardroom 1"
              time="Oct 10, 02:00 PM - 04:00 PM"
              status="Cancelled"
              statusColor="slate"
            />
          </div>
        </div>

        <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-3xl flex items-center justify-center mb-6">
            <LayoutDashboard size={40} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-3">Modular Hub</h3>
          <p className="text-slate-500 max-w-sm mb-8 leading-relaxed">
            Individual modules for Rooms, Calendar, and Reports are being progressively integrated into your workspace.
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-primary-500 rounded-full"></div>
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">System Progress: 65%</p>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, description, trend, color }) => {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100 shadow-blue-500/5',
    orange: 'text-orange-600 bg-orange-50 border-orange-100 shadow-orange-500/5',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100 shadow-emerald-500/5',
  };
  
  return (
    <div className={`p-8 rounded-[32px] border bg-white shadow-sm flex flex-col group hover:border-slate-300 transition-all duration-300`}>
      <div className={`p-3 rounded-2xl w-fit mb-6 ${colorClasses[color]}`}>
        {icon}
      </div>
      <span className="text-slate-500 font-bold text-sm mb-1">{title}</span>
      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-4xl font-black text-slate-900 tracking-tight">{value}</span>
        <span className="text-xs font-bold text-slate-400">{trend}</span>
      </div>
      <p className="text-xs font-medium text-slate-500 border-t border-slate-100 pt-4 mt-auto italic">
        {description}
      </p>
    </div>
  );
};

const ActivityItem = ({ title, time, status, statusColor }) => {
  const statusClasses = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    slate: 'bg-slate-100 text-slate-500 border-slate-200',
  };

  return (
    <div className="flex items-center justify-between group cursor-pointer">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all group-hover:scale-105 ${statusClasses[statusColor]}`}>
          {status === 'Approved' ? <CheckCircle2 size={24} /> : status === 'Pending' ? <Clock size={24} /> : <Calendar size={24} />}
        </div>
        <div>
          <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{title}</h4>
          <p className="text-xs font-medium text-slate-500 mt-0.5">{time}</p>
        </div>
      </div>
      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusClasses[statusColor]}`}>
        {status}
      </div>
    </div>
  );
};

export default Dashboard;
