import React, { useState, useEffect } from 'react';
import { bookingService as bService } from '../services/bookingService';
import { Calendar, Clock, MapPin, AlertCircle, Loader2, XCircle, CheckCircle2, History } from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const response = await bService.getBookings();
      setBookings(response.success && response.data ? response.data.bookings : []);
    } catch (err) {
      setError('Failed to fetch your bookings. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await bService.cancelBooking(id);
      // Refresh list
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Failed to cancel booking.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Retrieving your schedule...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Info */}
      <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
            <History size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1">Booking History</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Your Reservation Archive</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-4xl font-black text-slate-900 leading-none">{bookings.length}</span>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Records</p>
        </div>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-center gap-4 text-red-700">
          <AlertCircle size={24} />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Bookings List */}
      <div className="space-y-6">
        {bookings.length > 0 ? (
          bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={() => handleCancel(booking.id)} />
          ))
        ) : (
          <div className="text-center py-24 bg-white rounded-[40px] border border-slate-200 shadow-sm">
            <div className="w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
              <Calendar size={48} className="text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">Cloud is Empty</h3>
            <p className="text-slate-500 max-w-sm mx-auto font-medium">You haven't made any room reservations yet. Explore available workspaces to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const BookingCard = ({ booking, onCancel }) => {
  const statusStyles = {
    pending: 'bg-orange-50 text-orange-600 border-orange-100',
    approved: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    rejected: 'bg-red-50 text-red-600 border-red-100',
    cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  };

  const isCancellable = booking.status === 'pending' || booking.status === 'approved';

  return (
    <div className="group bg-white rounded-[32px] border border-slate-200 p-8 hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-300 transition-all duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Reservation Info */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
             <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusStyles[booking.status]}`}>
              {booking.status}
            </div>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reference #{booking.id}</span>
          </div>
          
          <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-tight group-hover:text-primary-600 transition-colors">
            {booking.purpose || booking.room_name || 'Room Reservation'}
          </h3>

          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin size={18} className="text-slate-400" />
              <span className="font-bold text-sm tracking-tight">{booking.room_name || 'Meeting Room'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar size={18} className="text-slate-400" />
              <span className="font-bold text-sm tracking-tight">{new Date(booking.start_datetime).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Clock size={18} className="text-slate-400" />
              <span className="font-bold text-sm tracking-tight">
                {new Date(booking.start_datetime).toLocaleTimeString(undefined, { timeStyle: 'short' })} - {new Date(booking.end_datetime).toLocaleTimeString(undefined, { timeStyle: 'short' })}
              </span>
            </div>
          </div>
        </div>

        {/* Action Area */}
        <div className="flex items-center gap-4 shrink-0">
          {isCancellable && (
            <button 
              onClick={onCancel}
              className="flex items-center gap-2 px-6 py-3.5 bg-white border border-red-100 text-red-600 rounded-2xl font-bold hover:bg-red-50 hover:border-red-200 transition-all text-xs uppercase tracking-widest"
            >
              <XCircle size={18} /> Cancel
            </button>
          )}
          {booking.status === 'approved' && (
            <div className="flex items-center gap-2 px-6 py-3.5 bg-emerald-50/50 text-emerald-700 rounded-2xl font-bold border border-emerald-100 text-xs uppercase tracking-widest pointer-events-none">
              <CheckCircle2 size={18} /> Confirmed
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBookings;
