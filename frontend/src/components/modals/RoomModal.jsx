import React, { useState, useEffect } from 'react';
import { X, DoorOpen, Users, Layers, Settings, Loader2, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { roomService } from '../../services/roomService';

const RoomModal = ({ isOpen, onClose, room, onSuccess }) => {
  const isEditMode = !!room;
  
  const [formData, setFormData] = useState({
    name: '',
    capacity: 1,
    type: 'Meeting Room',
    equipment: [],
    status: 'available'
  });
  
  const [newEquipment, setNewEquipment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, error, success
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isEditMode && room) {
      setFormData({
        name: room.name || '',
        capacity: room.capacity || 1,
        type: room.type || 'Meeting Room',
        equipment: typeof room.equipment === 'string' ? JSON.parse(room.equipment) : room.equipment || [],
        status: room.status || 'available'
      });
    } else {
      setFormData({
        name: '',
        capacity: 1,
        type: 'Meeting Room',
        equipment: [],
        status: 'available'
      });
    }
    setStatus('idle');
    setErrorMessage('');
  }, [room, isEditMode, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addEquipment = () => {
    if (newEquipment.trim() && !formData.equipment.includes(newEquipment.trim())) {
      setFormData(prev => ({
        ...prev,
        equipment: [...prev.equipment, newEquipment.trim()]
      }));
      setNewEquipment('');
    }
  };

  const removeEquipment = (item) => {
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.filter(i => i !== item)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('idle');
    
    try {
      const payload = {
        ...formData
      };

      let result;
      if (isEditMode) {
        result = await roomService.updateRoom(room.id, payload);
      } else {
        result = await roomService.createRoom(payload);
      }
      
      if (result.success) {
        setStatus('success');
        setTimeout(() => {
          onSuccess && onSuccess(result.data);
          onClose();
        }, 1500);
      } else {
        throw new Error(result.message || 'Operation failed');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in" 
        onClick={!isSubmitting ? onClose : undefined}
      ></div>
      
      {/* Modal Container */}
      <div className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
              {isEditMode ? <Settings size={24} /> : <Plus size={24} />}
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none mb-1">
                {isEditMode ? 'Modify Asset' : 'Initialize Asset'}
              </h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                {isEditMode ? `Updating Reference ID: ${room.id}` : 'New Resource Deployment'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            disabled={isSubmitting}
            className="w-10 h-10 flex items-center justify-center rounded-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8 max-h-[70vh] overflow-y-auto">
          {status === 'success' ? (
            <div className="py-12 text-center animate-in zoom-in-90 fill-mode-both">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-[32px] border border-emerald-100 flex items-center justify-center mx-auto mb-6 shadow-sm shadow-emerald-500/10">
                <CheckCircle2 size={40} strokeWidth={2.5} />
              </div>
              <h4 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">Deployment Success</h4>
              <p className="text-slate-500 font-medium max-w-xs mx-auto">
                Asset parameters have been synchronized with the central database.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {status === 'error' && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-700 text-sm animate-shake">
                  <AlertCircle className="shrink-0 mt-0.5" size={18} />
                  <span className="font-semibold">{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Asset Identity / Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <DoorOpen size={18} />
                    </div>
                    <input 
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g., Alpha Conference Room"
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Max Occupancy</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Users size={18} />
                    </div>
                    <input 
                      required
                      type="number"
                      min="1"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Classification</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Layers size={18} />
                    </div>
                    <select 
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-900 appearance-none"
                    >
                      <option value="Meeting Room">Meeting Room</option>
                      <option value="Conference Room">Conference Room</option>
                      <option value="Private Office">Private Office</option>
                      <option value="Training Hall">Training Hall</option>
                      <option value="Creative Studio">Creative Studio</option>
                    </select>
                  </div>
                </div>

                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Equipment Inventory</label>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                       <input 
                        type="text"
                        value={newEquipment}
                        onChange={(e) => setNewEquipment(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addEquipment())}
                        placeholder="Add hardware item..."
                        className="flex-1 px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-300"
                      />
                      <button 
                        type="button"
                        onClick={addEquipment}
                        className="px-6 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-800 transition-all"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.equipment.map((item, idx) => (
                        <span key={idx} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200">
                          {item}
                          <button type="button" onClick={() => removeEquipment(item)} className="text-slate-400 hover:text-red-500">
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                      {formData.equipment.length === 0 && (
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic ml-1">No hardware items mapped</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-span-full">
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Operational Status</label>
                   <div className="flex gap-4">
                      {['available', 'maintenance'].map((statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, status: statusOption }))}
                          className={`flex-1 py-4 rounded-2xl border font-black uppercase tracking-widest text-[10px] transition-all ${
                            formData.status === statusOption 
                             ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/10' 
                             : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          {statusOption}
                        </button>
                      ))}
                   </div>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  type="button" 
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 px-8 py-5 border border-slate-200 text-slate-700 rounded-[20px] font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 disabled:opacity-50 transition-all shadow-sm"
                >
                  Discard Changes
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-[2] bg-primary-600 text-white font-black py-5 rounded-[20px] shadow-2xl shadow-primary-500/20 hover:bg-primary-700 disabled:opacity-70 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={20} className="animate-spin" /> Finalizing...
                    </>
                  ) : (
                    isEditMode ? 'Authorize Update' : 'Initialize Asset'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomModal;
