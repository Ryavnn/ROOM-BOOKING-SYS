import React, { useState, useEffect } from 'react';
import { roomService } from '../../services/roomService';
import { DoorOpen, Plus, Edit2, Trash2, Users, Layers, Settings, Loader2, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import RoomModal from '../../components/modals/RoomModal';

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const fetchRooms = async () => {
    setIsLoading(true);
    try {
      const response = await roomService.getAllRooms();
      setRooms(response.success && response.data ? response.data.rooms : []);
    } catch (err) {
      setError('Unreachable backend. Please audit your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);
  
  const handleCreate = () => {
    setSelectedRoom(null);
    setIsModalOpen(true);
  };

  const handleEdit = (room) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleModalSuccess = () => {
    fetchRooms();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you absolutely sure you want to delete room "${name}"? All associated bookings will be lost.`)) return;
    
    try {
      await roomService.deleteRoom(id);
      fetchRooms();
    } catch (err) {
      alert(err.message || 'Deletion failed.');
    }
  };

  const parseEquipment = (equipment) => {
    if (!equipment) return [];
    if (Array.isArray(equipment)) return equipment;
    try {
      return JSON.parse(equipment);
    } catch (e) {
      return [];
    }
  };

  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Auditing room inventory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between overflow-hidden relative group">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
              <Layers size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1">Room Inventory</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Asset Management</p>
            </div>
          </div>
          <div className="text-right relative z-10">
            <span className="text-4xl font-black text-slate-900 leading-none">{rooms.length}</span>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Assets</p>
          </div>
          <div className="absolute top-0 right-0 w-1/2 h-full bg-slate-50 translate-x-1/2 group-hover:translate-x-1/3 transition-transform duration-700"></div>
        </div>

        <button 
          onClick={handleCreate}
          className="bg-primary-600 text-white rounded-[32px] p-8 flex items-center justify-center gap-3 hover:bg-primary-700 transition-all group shadow-xl shadow-primary-500/20"
        >
          <Plus size={32} className="group-hover:scale-110 transition-transform" />
          <span className="text-xl font-black uppercase tracking-tight leading-none text-left">Initialize New Asset</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-6 rounded-[28px] border border-slate-200 shadow-sm">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
          <input 
          type="text" 
          placeholder="Search by name, capacity, or location..." 
          className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
    </div>

    {error && (
      <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-center gap-4 text-red-700">
        <AlertCircle size={24} />
        <p className="font-medium">{error}</p>
      </div>
    )}

    {/* Rooms Table */}
    <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
      {filteredRooms.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Name</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Specifications</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operational Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRooms.map((room) => (
                <tr key={room.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 border border-slate-200 group-hover:bg-slate-900 group-hover:text-white transition-all">
                        <DoorOpen size={24} />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 leading-none mb-1 text-lg group-hover:text-primary-600 transition-colors uppercase tracking-tight">{room.name}</p>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ref: {String(room.id || '').slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Users size={14} className="text-slate-400" />
                        <span className="text-sm font-bold tracking-tight">Capacity: {room.capacity}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Settings size={14} className="text-slate-400" />
                        <span className="text-xs font-semibold text-slate-400 truncate max-w-[150px]">
                          {parseEquipment(room.equipment).join(', ') || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${room.status === 'available' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${room.status === 'available' ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                        {room.status}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400 group-hover:text-slate-500">
                        <button 
                          onClick={() => handleEdit(room)}
                          className="p-3 text-slate-400 hover:text-primary-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 shadow-sm shadow-transparent hover:shadow-primary-500/5"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(room.id, room.name)}
                          className="p-3 text-slate-400 hover:text-red-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 shadow-sm shadow-transparent hover:shadow-red-500/5"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
              <Layers size={40} className="text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight leading-none">Inventory Clear</h3>
            <p className="text-slate-500 max-w-sm mx-auto font-medium">No assets recorded in this sector. Proceed to initialization to begin deployment.</p>
          </div>
        )}
      </div>
      
      {/* Room Modal */}
      <RoomModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        room={selectedRoom}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
};

export default RoomManagement;
