import React, { useState, useEffect } from 'react';
import { accommodationService } from '../../services/accommodationService';
import { Sparkles, Loader2, AlertCircle, CheckCircle, Calendar, X } from 'lucide-react';

const AmenityBookings = () => {
  const [amenities, setAmenities]     = useState([]);
  const [myBookings, setMyBookings]   = useState([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [error, setError]             = useState('');
  const [bookingModal, setBookingModal] = useState(null); // the amenity being booked
  const [success, setSuccess]         = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [amenRes, bookRes] = await Promise.all([
        accommodationService.getAmenities(),
        accommodationService.getMyAmenityBookings()
      ]);
      setAmenities(amenRes?.data || []);
      setMyBookings(bookRes?.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleBookingSuccess = (booking) => {
    setBookingModal(null);
    setSuccess(`${booking.amenity_name} booked successfully and added to your bill.`);
    loadData();
    setTimeout(() => setSuccess(''), 5000);
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <Loader2 className="text-primary-500 animate-spin" size={44} />
        <p className="text-slate-400 font-medium animate-pulse">Loading amenities...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Amenities</h1>
        <p className="text-slate-500 mt-1">Book any service below — charges are automatically added to your bill.</p>
      </div>

      {error && (
        <div className="p-5 bg-red-50 border border-red-100 rounded-[24px] flex items-center gap-4 text-red-700">
          <AlertCircle size={20} /><p className="font-semibold">{error}</p>
        </div>
      )}
      {success && (
        <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-[24px] flex items-center gap-4 text-emerald-700">
          <CheckCircle size={20} /><p className="font-semibold">{success}</p>
        </div>
      )}

      {/* Amenity Catalog */}
      <div>
        <h2 className="text-lg font-black text-slate-900 mb-4">Available Services</h2>
        {amenities.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-[28px] border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-medium">No amenities available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {amenities.map(amenity => (
              <div
                key={amenity.id}
                className="group bg-white border border-slate-200 rounded-[28px] p-6 hover:shadow-xl hover:shadow-slate-200/50 hover:border-primary-500/20 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
                    <Sparkles size={22} className="text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 group-hover:text-primary-600 transition-colors">{amenity.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{amenity.unit}</p>
                  </div>
                </div>

                {amenity.description && (
                  <p className="text-sm text-slate-500 leading-relaxed mb-4">{amenity.description}</p>
                )}

                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Price</p>
                    <p className="text-xl font-black text-slate-900">KES {parseFloat(amenity.price).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => setBookingModal(amenity)}
                    className="bg-slate-900 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/10 group-hover:-translate-y-0.5 transition-all text-sm"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Bookings */}
      {myBookings.length > 0 && (
        <div>
          <h2 className="text-lg font-black text-slate-900 mb-4">My Amenity Bookings</h2>
          <div className="bg-white border border-slate-200 rounded-[28px] overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Amenity', 'Qty', 'Unit Price', 'Total', 'Booked For', 'Status'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myBookings.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4 font-bold text-slate-900">{b.amenity_name}</td>
                    <td className="px-5 py-4 text-slate-600">{b.quantity}</td>
                    <td className="px-5 py-4 text-slate-600">KES {parseFloat(b.unit_price).toLocaleString()}</td>
                    <td className="px-5 py-4 font-bold text-slate-900">KES {parseFloat(b.total_price).toLocaleString()}</td>
                    <td className="px-5 py-4 text-slate-500">{b.booked_for ? new Date(b.booked_for).toLocaleString() : '—'}</td>
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg
                        ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          b.status === 'cancelled' ? 'bg-red-50 text-red-700 border border-red-200' :
                          'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingModal && (
        <BookingModal
          amenity={bookingModal}
          onClose={() => setBookingModal(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
const BookingModal = ({ amenity, onClose, onSuccess }) => {
  const [form, setForm] = useState({ quantity: 1, booked_for: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const total = form.quantity * parseFloat(amenity.price);

  const handleSubmit = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await accommodationService.bookAmenity({
        amenity_id: amenity.id,
        quantity:   parseInt(form.quantity),
        booked_for: form.booked_for || undefined,
        notes:      form.notes || undefined
      });
      onSuccess(res?.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-8 border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-black text-slate-900">{amenity.name}</h2>
            <p className="text-sm text-slate-400 mt-0.5">KES {parseFloat(amenity.price).toLocaleString()} {amenity.unit}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors"><X size={20} /></button>
        </div>

        <div className="p-8 space-y-5">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700 text-sm">
              <AlertCircle size={16} /><p className="font-semibold">{error}</p>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Quantity</label>
            <input
              type="number" min={1} value={form.quantity}
              onChange={e => setForm(f => ({...f, quantity: e.target.value}))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><Calendar size={12} /> Preferred Date & Time (optional)</label>
            <input
              type="datetime-local" value={form.booked_for}
              onChange={e => setForm(f => ({...f, booked_for: e.target.value}))}
              min={new Date().toISOString().slice(0, 16)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Notes (optional)</label>
            <textarea
              rows={2} value={form.notes}
              onChange={e => setForm(f => ({...f, notes: e.target.value}))}
              placeholder="Any special requests..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex justify-between">
            <span className="font-bold text-slate-600">Total to add to bill</span>
            <span className="text-xl font-black text-slate-900">KES {total.toLocaleString()}</span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={saving || form.quantity < 1}
            className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl hover:shadow-xl hover:shadow-slate-900/10 disabled:opacity-40 transition-all flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
            {saving ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AmenityBookings;
