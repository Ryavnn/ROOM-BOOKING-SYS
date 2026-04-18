import React, { useState, useEffect } from 'react';
import { roomService } from '../services/roomService';
import { DoorOpen, Users, Search, SlidersHorizontal, Loader2, AlertCircle } from 'lucide-react';
import BookingModal from '../components/modals/BookingModal';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  
  // Booking Modal State
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await roomService.getAllRooms();
        // Assuming response structure is { success: true, data: [...] }
        setRooms(response.success && response.data ? response.data.rooms : []);
      } catch (err) {
        setError('Failed to load rooms. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const handleBookClick = (room) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleBookingSuccess = (booking) => {
    // Optionally refresh rooms or show a global toast
    console.log('Booking successful:', booking);
  };

  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(filter.toLowerCase()) ||
    room.description.toLowerCase().includes(filter.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Cataloging Workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-6 rounded-[28px] border border-slate-200 shadow-sm">
        <div className="relative w-full md:max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search rooms by name or features..." 
            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-medium"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all">
            <SlidersHorizontal size={18} /> Filters
          </button>
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-slate-900/10 transition-all">
            Check Availability
          </button>
        </div>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-center gap-4 text-red-700">
          <AlertCircle size={24} />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Rooms Grid */}
      {filteredRooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredRooms.map((room) => (
            <RoomCard 
              key={room.id} 
              room={room} 
              onBook={() => handleBookClick(room)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <DoorOpen size={40} className="text-slate-300" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">No rooms found</h3>
          <p className="text-slate-500 max-w-xs mx-auto">Try adjusting your search filters or check back later for updates.</p>
        </div>
      )}

      {/* Booking Modal */}
      {selectedRoom && (
        <BookingModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          room={selectedRoom}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

const RoomCard = ({ room, onBook }) => {
  // Parse equipment if it's a JSON string
  const equipment = typeof room.equipment === 'string' ? JSON.parse(room.equipment) : room.equipment || [];

  return (
    <div className="group bg-white rounded-[32px] border border-slate-200 overflow-hidden hover:shadow-2xl hover:shadow-slate-200/50 hover:border-primary-500/20 transition-all duration-500 flex flex-col">
      {/* Card Header (Image Placeholder) */}
      <div className="h-56 bg-slate-100 flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform duration-700">
        <DoorOpen className="text-slate-200" size={64} />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest text-slate-900 shadow-sm">
          {room.status === 'available' ? 'Available' : 'Maintenance'}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-8 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-2xl font-black text-slate-900 group-hover:text-primary-600 transition-colors uppercase tracking-tight leading-tight">{room.name}</h3>
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
            <Users size={16} className="text-slate-400" />
            <span className="text-sm font-black text-slate-700 leading-none">{room.capacity}</span>
          </div>
        </div>
        
        <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-2">
          {room.description || 'A professional workspace designed for high-impact meetings and collaboration sessions.'}
        </p>

        {/* Equipment Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {equipment.length > 0 ? (
            equipment.slice(0, 3).map((item, idx) => (
              <span key={idx} className="px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <CheckIcon className="w-3 h-3" /> {item}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Standard Workspace</span>
          )}
          {equipment.length > 3 && (
            <span className="px-3 py-1 bg-slate-50 text-slate-400 rounded-lg text-[10px] font-black uppercase tracking-wider">
              +{equipment.length - 3} More
            </span>
          )}
        </div>

        <div className="mt-auto pt-6 border-t border-slate-50">
          <button 
            disabled={room.status !== 'available'}
            onClick={onBook}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/10 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition-all flex items-center justify-center gap-2 group-hover:translate-y-[-2px]"
          >
            Request Booking
          </button>
        </div>
      </div>
    </div>
  );
};

const CheckIcon = (props) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default Rooms;
