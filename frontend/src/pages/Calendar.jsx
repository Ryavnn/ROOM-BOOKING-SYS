import React, { useState, useEffect } from 'react';
import { roomService } from '../services/roomService';
import { bookingService } from '../services/bookingService';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Users, Loader2, AlertCircle } from 'lucide-react';
import BookingModal from '../components/modals/BookingModal';

const Calendar = () => {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Booking Modal State
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [preSelectedDate, setPreSelectedDate] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [roomRes, bookingRes] = await Promise.all([
          roomService.getAllRooms(),
          bookingService.getBookings({ all: true }) // Universal view
        ]);
        setRooms(roomRes.success ? (roomRes.data?.rooms || []) : []);
        setBookings(bookingRes.success ? (bookingRes.data?.bookings || []) : []);
      } catch (err) {
        setError('Failed to synchronize schedule data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleBookClick = (room, day) => {
    setSelectedRoom(room);
    setPreSelectedDate(day.toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleBookingSuccess = () => {
    // Refresh bookings to reflect the new state (might be pending, but good to show)
    const refreshData = async () => {
      try {
        const bookingRes = await bookingService.getBookings();
        setBookings(bookingRes.success ? (bookingRes.data?.bookings || []) : []);
      } catch (err) {
        console.error('Failed to partial refresh schedule:', err);
      }
    };
    refreshData();
  };

  const nextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  const prevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const getWeekDays = (start) => {
    const days = [];
    const d = new Date(start);
    d.setDate(d.getDate() - d.getDay()); // Reset to Sunday
    for (let i = 0; i < 7; i++) {
      days.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return days;
  };

  const days = getWeekDays(currentDate);

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Loading weekly deployment grid...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      {/* Calendar Header */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
            <CalendarIcon size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1">Weekly Schedule</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">Internal Spatial Allocation</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={prevWeek} className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 transition-all text-slate-600">
            <ChevronLeft size={20} />
          </button>
          <div className="text-center min-w-[200px]">
            <span className="font-black text-slate-900 uppercase tracking-tight">
              {days[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} — {days[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <button onClick={nextWeek} className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 transition-all text-slate-600">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700">
          <AlertCircle size={20} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Schedule Grid */}
      <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="w-64 px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white sticky left-0 z-20 shadow-[10px_0_15px_-10px_rgba(0,0,0,0.05)]">Asset Identity</th>
                {days.map((day, idx) => {
                  const hasDayBookings = bookings.some(b => 
                    new Date(b.start_datetime).toDateString() === day.toDateString() &&
                    b.status === 'approved'
                  );
                  const isToday = day.toDateString() === new Date().toDateString();
                  
                  return (
                    <th key={idx} className={`px-4 py-6 border-l border-slate-100 text-center relative ${isToday ? 'bg-primary-50/30' : hasDayBookings ? 'bg-slate-50/50' : ''}`}>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{day.toLocaleDateString(undefined, { weekday: 'short' })}</p>
                      <div className="flex flex-col items-center">
                        <p className={`text-xl font-black ${isToday ? 'text-primary-600' : 'text-slate-900'}`}>{day.getDate()}</p>
                        {hasDayBookings && (
                          <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-1 animate-pulse"></div>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rooms.map((room) => (
                <tr key={room.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-8 bg-white sticky left-0 z-10 shadow-[10px_0_15px_-10px_rgba(0,0,0,0.05)] border-r border-slate-50">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 uppercase tracking-tight text-lg leading-tight group-hover:text-primary-600 transition-colors">{room.name}</span>
                      <div className="flex items-center gap-2 mt-2 text-slate-400">
                        <Users size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Cap: {room.capacity}</span>
                      </div>
                    </div>
                  </td>
                  {days.map((day, idx) => {
                    const dayBookings = bookings.filter(b => 
                      b.room_id === room.id && 
                      new Date(b.start_datetime).toDateString() === day.toDateString() &&
                      b.status === 'approved'
                    );
                    const isToday = day.toDateString() === new Date().toDateString();

                    return (
                      <td key={idx} className={`p-4 border-l border-slate-100 min-h-[120px] align-top transition-colors ${isToday ? 'bg-primary-50/10' : dayBookings.length > 0 ? 'bg-slate-50/20' : ''}`}>
                        <div className="space-y-2">
                          {dayBookings.length > 0 ? dayBookings.map((b) => (
                            <div key={b.id} className="p-3 bg-slate-900 text-white rounded-2xl shadow-lg shadow-slate-900/10 border border-slate-800 flex flex-col gap-1 transition-transform hover:scale-[1.02] cursor-pointer">
                               <span className="text-[10px] font-black uppercase tracking-widest text-primary-400 truncate">{b.user_name || 'Reserved'}</span>
                               <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                 <Clock size={10} />
                                 <span>{new Date(b.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                               </div>
                            </div>
                          )) : (
                            <div className="h-20 flex items-center justify-center border-2 border-dashed border-slate-50 rounded-3xl group/btn opacity-40 hover:opacity-100 transition-all hover:bg-white hover:border-primary-100 hover:shadow-sm">
                               <button 
                                 onClick={() => handleBookClick(room, day)}
                                 className="flex flex-col items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary-600 transition-colors"
                               >
                                 <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center mb-1 group-hover/btn:bg-primary-50 transition-colors">
                                   <span className="text-lg">+</span>
                                 </div>
                                 Book Now
                               </button>
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Modal Initialization */}
      {selectedRoom && (
        <BookingModal 
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRoom(null);
          }}
          room={selectedRoom}
          onSuccess={handleBookingSuccess}
          initialDate={preSelectedDate}
        />
      )}
    </div>
  );
};

export default Calendar;
