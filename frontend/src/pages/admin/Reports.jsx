import React, { useState, useEffect } from 'react';
import { reportService } from '../../services/reportService';
import { PieChart, TrendingUp, Users, DoorOpen, Calendar, Download, Loader2, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Reports = () => {
  const [data, setData] = useState({
    summary: null,
    usage: [],
    users: [],
    peaks: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      setIsLoading(true);
      try {
        const [summary, usage, users, peaks] = await Promise.all([
          reportService.getBookingSummary(),
          reportService.getRoomUsage(),
          reportService.getUserActivity(),
          reportService.getPeakTimes()
        ]);
        
        setData({
          summary: (summary.success && summary.data) ? summary.data : null,
          usage: (usage.success && usage.data) ? usage.data.rooms : [],
          users: (users.success && users.data) ? users.data.users : [],
          peaks: (peaks.success && peaks.data) ? peaks.data : []
        });
      } catch (err) {
        setError('Analytical backend synchronization failed.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Aggregating system metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-10">
      {/* Header & Export */}
      <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between overflow-hidden relative group">
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
            <PieChart size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1">System Intelligence</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Real-time Performance Metrics</p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button 
            onClick={() => reportService.exportReport()}
            className="flex items-center gap-2 px-6 py-3.5 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all uppercase tracking-widest text-[10px]"
          >
            <Download size={16} /> Export CSV
          </button>
          <button 
            onClick={() => reportService.generatePDFReport(data)}
            className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-slate-900/10 transition-all uppercase tracking-widest text-[10px]"
          >
            <PieChart size={16} /> Export PDF
          </button>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-slate-50 translate-x-1/4 group-hover:translate-x-1/2 transition-transform duration-1000"></div>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-center gap-4 text-red-700">
          <AlertCircle size={24} />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Reservations" 
          value={data.summary?.total_bookings || 0} 
          icon={<Calendar size={20} />} 
          trend="+12%" 
          trendDir="up"
        />
        <MetricCard 
          title="Active Occupancy" 
          value="68%" 
          icon={<DoorOpen size={20} />} 
          trend="+5%" 
          trendDir="up"
        />
        <MetricCard 
          title="User Engagement" 
          value={data.users?.length || 0} 
          icon={<Users size={20} />} 
          trend="-2%" 
          trendDir="down"
        />
        <MetricCard 
          title="Avg. Duration" 
          value="2.4h" 
          icon={<TrendingUp size={20} />} 
          trend="+18%" 
          trendDir="up"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Room Usage Chart-like list */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
             Asset Utilization <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 px-2 py-1 rounded-lg text-slate-400 font-sans">Top Performers</span>
          </h3>
          <div className="space-y-8">
            {data.usage.map((item, idx) => (
              <div key={idx} className="space-y-3">
                <div className="flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="font-black text-slate-900 uppercase tracking-tight text-lg">{item.room_name}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.booking_count} Sessions Recorded</span>
                  </div>
                  <span className="font-black text-primary-600 text-xl">{Math.round((item.booking_count / (data.summary?.total_bookings || 1)) * 100)}%</span>
                </div>
                <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                  <div 
                    className="h-full bg-slate-900 rounded-full transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(15,23,42,0.1)]"
                    style={{ width: `${Math.round((item.booking_count / (data.summary?.total_bookings || 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Times heat-map-like list */}
        <div className="bg-slate-900 rounded-[32px] p-8 shadow-xl shadow-slate-900/20 text-white overflow-hidden relative">
          <h3 className="text-xl font-bold mb-8 relative z-10">Peak Occupancy</h3>
          <div className="space-y-6 relative z-10">
             {data.peaks.slice(0, 6).map((peak, idx) => (
               <div key={idx} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-white/5 hover:bg-slate-800 transition-colors">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center text-primary-400 border border-primary-500/20">
                     <TrendingUp size={16} />
                   </div>
                   <span className="font-bold text-sm">{peak.hour}:00 - {peak.hour+1}:00</span>
                 </div>
                 <span className="font-black text-primary-400">{peak.count} Hits</span>
               </div>
             ))}
          </div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon, trend, trendDir }) => (
  <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col group">
    <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-slate-900 group-hover:text-white transition-all">
      {icon}
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
    <div className="flex items-end justify-between">
      <span className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{value}</span>
      <div className={`flex items-center gap-1 text-xs font-bold ${trendDir === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
        {trendDir === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {trend}
      </div>
    </div>
  </div>
);

export default Reports;
