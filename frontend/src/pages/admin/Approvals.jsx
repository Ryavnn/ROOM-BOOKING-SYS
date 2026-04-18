import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { approvalService } from '../../services/approvalService';
import { CheckCircle2, XCircle, Clock, Calendar, User, MapPin, Loader2, AlertCircle, Inbox } from 'lucide-react';

const Approvals = () => {
  const [pendingBookings, setPendingBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPending = async () => {
    setIsLoading(true);
    try {
      const response = await bookingService.getBookings();
      // Backend returns { success, data: { bookings, count } }
      const bookings = response.success ? (response.data?.bookings || []) : [];
      const filtered = bookings.filter(b => b.status === 'pending');
      setPendingBookings(filtered);
    } catch (err) {
      setError('Unreachable backend. Please audit your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') {
        await approvalService.approveBooking(id);
      } else {
        await approvalService.rejectBooking(id);
      }
      // Refresh list
      fetchPending();
    } catch (err) {
      alert(err.message || `Failed to ${action} booking.`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Scanning approval queue...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Admin Queue Header */}
      <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between overflow-hidden relative group">
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
            <Inbox size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1">Approval Queue</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Operational Oversight</p>
          </div>
        </div>
        <div className="text-right relative z-10">
          <span className="text-5xl font-black text-slate-900 leading-none">{pendingBookings.length}</span>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Pending Requests</p>
        </div>
        
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-slate-50 rounded-full group-hover:scale-110 transition-transform duration-700"></div>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-center gap-4 text-red-700">
          <AlertCircle size={24} />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Pending Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
        {pendingBookings.length > 0 ? (
          pendingBookings.map((booking) => (
            <ApprovalCard 
              key={booking.id} 
              booking={booking} 
              onApprove={() => handleAction(booking.id, 'approve')}
              onReject={() => handleAction(booking.id, 'reject')}
            />
          ))
        ) : (
          <div className="col-span-full text-center py-32 bg-white rounded-[40px] border border-slate-200 shadow-sm">
            <div className="w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} className="text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">Queue Cleared</h3>
            <p className="text-slate-500 max-w-sm mx-auto font-medium">All reservation requests have been processed. Great work!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ApprovalCard = ({ booking, onApprove, onReject }) => {
  return (
    <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm flex flex-col hover:border-slate-300 transition-all">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center border border-orange-100 shrink-0">
          <Clock size={20} />
        </div>
        <div className="overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">New Request</p>
          <h4 className="font-bold text-slate-900 truncate">RE: {booking.purpose || 'Reservation'}</h4>
        </div>
      </div>

      <div className="space-y-4 mb-10 flex-1">
        <div className="flex items-center gap-3 text-slate-600">
          <User size={18} className="text-slate-400 shrink-0" />
          <span className="font-bold text-sm truncate uppercase tracking-tight">{booking.user_name || 'Anonymous User'}</span>
        </div>
        <div className="flex items-center gap-3 text-slate-600">
          <MapPin size={18} className="text-slate-400 shrink-0" />
          <span className="font-bold text-sm tracking-tight">{booking.room_name || 'Meeting Room'}</span>
        </div>
        <div className="flex items-center gap-3 text-slate-600">
          <Calendar size={18} className="text-slate-400 shrink-0" />
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight">{new Date(booking.start_datetime).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {new Date(booking.start_datetime).toLocaleTimeString(undefined, { timeStyle: 'short' })} - {new Date(booking.end_datetime).toLocaleTimeString(undefined, { timeStyle: 'short' })}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 border-t border-slate-50 pt-8">
        <button 
          onClick={onReject}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-red-100 text-red-600 rounded-2xl font-bold hover:bg-red-50 hover:border-red-200 transition-all text-[10px] uppercase tracking-widest"
        >
          <XCircle size={18} /> Reject
        </button>
        <button 
          onClick={onApprove}
          className="flex-[1.5] flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 text-[10px] uppercase tracking-widest"
        >
          <CheckCircle2 size={18} /> Approve
        </button>
      </div>
    </div>
  );
};

export default Approvals;
