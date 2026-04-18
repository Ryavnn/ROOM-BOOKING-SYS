import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlignLeft, Users, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { bookingService } from '../../services/bookingService';

const BookingModal = ({ isOpen, onClose, room, onSuccess, initialDate }) => {
  const [formData, setFormData] = useState({
    purpose: '',
    attendees: 1,
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00'
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, error, success
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        date: initialDate || new Date().toISOString().split('T')[0],
        purpose: '',
        attendees: 1
      }));
      setStatus('idle');
      setErrorMessage('');
    }
  }, [isOpen, initialDate]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('idle');
    
    try {
      // Standardize to UTC ISO 8601 before sending to API 
      // This ensures consistency between frontend/backend regardless of timezones
      const startObj = new Date(`${formData.date}T${formData.startTime}:00`);
      const endObj = new Date(`${formData.date}T${formData.endTime}:00`);

      const payload = {
        room_id: room?.id,
        purpose: formData.purpose,
        attendees: parseInt(formData.attendees),
        start_datetime: startObj.toISOString(),
        end_datetime: endObj.toISOString()
      };

      const result = await bookingService.createBooking(payload);
      
      if (result.success) {
        setStatus('success');
        setTimeout(() => {
          onSuccess && onSuccess(result.data);
          onClose();
        }, 2000);
      } else {
        throw new Error(result.message || 'Booking failed');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message || 'An unexpected error occurred during booking.');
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
      <div className="relative w-full max-w-xl bg-white rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none mb-2">Book {room.name}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Workspace Reservation</p>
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
        <div className="p-8">
          {status === 'success' ? (
            <div className="py-12 text-center animate-in zoom-in-90 fill-mode-both">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-[28px] border border-emerald-100 flex items-center justify-center mx-auto mb-6 shadow-sm shadow-emerald-500/10">
                <CheckCircle2 size={40} strokeWidth={2.5} />
              </div>
              <h4 className="text-2xl font-black text-slate-900 mb-2">Booking Requested!</h4>
              <p className="text-slate-500 font-medium max-w-xs mx-auto">
                Your request has been submitted for admin approval. You'll be notified once it's reviewed.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {status === 'error' && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-700 text-sm animate-shake">
                  <AlertCircle className="shrink-0 mt-0.5" size={18} />
                  <span className="font-semibold">{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Session Purpose</label>
                  <div className="relative group">
                    <div className="absolute top-4 left-4 text-slate-400 group-focus-within:text-primary-500 transition-colors pointer-events-none">
                      <AlignLeft size={18} />
                    </div>
                    <textarea 
                      required
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleChange}
                      rows="2"
                      placeholder="e.g., Weekly Strategic sync or Project planning..."
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-semibold text-slate-900 resize-none"
                    ></textarea>
                  </div>
                </div>

                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Expected Attendees</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Users size={18} />
                    </div>
                    <input 
                      required
                      type="number"
                      min="1"
                      name="attendees"
                      value={formData.attendees}
                      onChange={handleChange}
                      placeholder="Number of persons..."
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-semibold text-slate-900"
                    />
                  </div>
                </div>

                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Reservation Date</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Calendar size={18} />
                    </div>
                    <input 
                      required
                      type="date"
                      name="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-semibold text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Start Time</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Clock size={18} />
                    </div>
                    <input 
                      required
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-semibold text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">End Time</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Clock size={18} />
                    </div>
                    <input 
                      required
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-semibold text-slate-900"
                    />
                  </div>
                </div>

              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="button" 
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-4 border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 disabled:opacity-50 transition-all uppercase tracking-widest text-xs"
                >
                  Discard
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-[2] bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/10 hover:bg-slate-800 disabled:opacity-70 transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Verifying...
                    </>
                  ) : (
                    'Confirm Reservation'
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

export default BookingModal;
