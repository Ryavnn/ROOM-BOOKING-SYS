import React, { useState, useEffect } from 'react';
import { auditService } from '../../services/auditService';
import { History, Shield, Fingerprint, Calendar, Search, Filter, Loader2, AlertCircle, Eye } from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    action: '',
    entity_type: ''
  });

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await auditService.getLogs(filters);
      setLogs(response.success && response.data ? response.data.logs : []);
    } catch (err) {
      setError('Audit synchronization failed. Security integrity check recommended.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Reconstructing event timeline...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      {/* Security Header */}
      <div className="bg-slate-900 p-8 rounded-[32px] shadow-2xl shadow-slate-900/40 flex items-center justify-between border border-white/5 relative overflow-hidden group">
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-16 h-16 bg-primary-600/20 text-primary-400 rounded-2xl flex items-center justify-center border border-primary-500/20 shadow-[0_0_40px_rgba(37,99,235,0.1)]">
            <Fingerprint size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight leading-none mb-1">Security Audit Trail</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Immutable Event Logs</p>
          </div>
        </div>
        <div className="text-right relative z-10">
          <span className="text-4xl font-black text-white leading-none">{logs.length}</span>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Logged Events</p>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
      </div>

      {/* Advanced Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-[24px] border border-slate-200 flex items-center gap-3">
          <Search size={18} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search records..." 
            className="flex-1 bg-transparent border-none outline-none font-bold text-sm text-slate-900 placeholder:text-slate-300"
          />
        </div>
        <div className="bg-white p-4 rounded-[24px] border border-slate-200 flex items-center gap-3">
          <Filter size={18} className="text-slate-400" />
          <select 
            name="action"
            value={filters.action}
            onChange={handleFilterChange}
            className="flex-1 bg-transparent border-none outline-none font-bold text-sm text-slate-900 cursor-pointer appearance-none uppercase tracking-widest text-xs"
          >
             <option value="">All Operations</option>
             <option value="create">Initializations</option>
             <option value="update">Modifications</option>
             <option value="delete">Deletions</option>
             <option value="approve">Approvals</option>
          </select>
        </div>
        <div className="bg-white p-4 rounded-[24px] border border-slate-200 flex items-center gap-3">
          <Shield size={18} className="text-slate-400" />
          <select 
             name="entity_type"
             value={filters.entity_type}
             onChange={handleFilterChange}
             className="flex-1 bg-transparent border-none outline-none font-bold text-sm text-slate-900 cursor-pointer appearance-none uppercase tracking-widest text-xs"
          >
             <option value="">All Entities</option>
             <option value="booking">Bookings</option>
             <option value="room">Rooms</option>
             <option value="user">Personnels</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-center gap-4 text-red-700">
          <AlertCircle size={24} />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Logs Timeline */}
      <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
        {logs.length > 0 ? (
          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Timestamp</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Initiator</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Insight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {logs.map((log) => (
                      <tr key={log.id} className="group hover:bg-slate-50/80 transition-colors">
                        <td className="px-8 py-6">
                           <div className="flex items-center gap-3 text-slate-500">
                             <Calendar size={14} className="text-slate-300" />
                             <span className="text-xs font-bold font-mono tracking-tighter">{new Date(log.created_at).toLocaleString()}</span>
                           </div>
                        </td>
                        <td className="px-8 py-6">
                           <div className="flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 border border-slate-200 uppercase">{log.actor_name?.charAt(0) || 'S'}</div>
                             <span className="font-bold text-sm text-slate-900 tracking-tight">{log.actor_name || 'System'}</span>
                           </div>
                        </td>
                        <td className="px-8 py-6 text-sm font-bold text-slate-500 tracking-tight uppercase text-[10px]">
                            {log.entity_type} <span className="text-slate-300 tracking-widest">#</span> {String(log.entity_id || '').slice(0, 8)}
                        </td>
                        <td className="px-8 py-6">
                           <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                             log.action === 'create' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                             log.action === 'delete' ? 'bg-red-50 text-red-600 border-red-100' :
                             log.action === 'update' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                             'bg-orange-50 text-orange-600 border-orange-100'
                           }`}>
                             {log.action}
                           </span>
                        </td>
                        <td className="px-8 py-6 text-right">
                           <button className="p-2 text-slate-300 hover:text-slate-900 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-100 group-hover:scale-110">
                             <Eye size={16} />
                           </button>
                        </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        ) : (
          <div className="py-32 text-center">
             <div className="w-20 h-20 bg-slate-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                <History size={40} className="text-slate-200" />
             </div>
             <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">Zero Activity Recorded</h3>
             <p className="text-slate-500 max-w-sm mx-auto font-medium">The audit trail is currently silent. All system modifications will be logged here for forensic oversight.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLogs;
