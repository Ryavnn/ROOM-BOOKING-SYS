import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { accommodationService } from '../../services/accommodationService';
import { Link } from 'react-router-dom';
import {
  BedDouble, Hotel, Star, ReceiptText, CalendarDays,
  Loader2, AlertCircle, ChevronRight, Sparkles
} from 'lucide-react';

const GuestPortal = () => {
  const { user } = useAuth();
  const [stay, setStay]   = useState(null);
  const [bill, setBill]   = useState(null);
  const [amenityBookings, setAmenityBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        // Fetch guest's stays (backend restricts to own stays for guest role)
        const staysRes = await accommodationService.getStays({ status: 'active' });
        const activeStay = staysRes?.data?.[0] || null;
        setStay(activeStay);

        if (activeStay) {
          const billRes = await accommodationService.getBill(activeStay.id);
          setBill(billRes?.data?.bill || null);
          setAmenityBookings(billRes?.data?.amenityBookings || []);
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <Loader2 className="text-primary-500 animate-spin" size={44} />
        <p className="text-slate-400 font-medium animate-pulse">Loading your stay...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Banner */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-[32px] p-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-8 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-12 w-40 h-40 bg-white rounded-full blur-2xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-amber-400" />
            <span className="text-amber-400 text-xs font-black uppercase tracking-widest">Guest Portal</span>
          </div>
          <h1 className="text-3xl font-black mb-1">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-slate-400 text-sm">
            {stay
              ? `You're checked in to Room ${stay.room_number} · ${stay.room_type}`
              : 'You have no active stay at this time.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-5 bg-red-50 border border-red-100 rounded-[24px] flex items-center gap-4 text-red-700">
          <AlertCircle size={20} /><p className="font-semibold">{error}</p>
        </div>
      )}

      {!stay ? (
        <div className="text-center py-20 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Hotel size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Active Stay</h3>
          <p className="text-slate-400 text-sm">Please see the front desk to check in.</p>
        </div>
      ) : (
        <>
          {/* Stay Info Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Room',        value: `Room ${stay.room_number}`,          icon: <BedDouble size={20} className="text-slate-500" /> },
              { label: 'Room Type',   value: stay.room_type?.toUpperCase(),        icon: <Star size={20} className="text-amber-500" /> },
              { label: 'Check-Out',   value: stay.check_out_date?.split('T')[0],  icon: <CalendarDays size={20} className="text-slate-500" /> },
              { label: 'Nights',      value: stay.nights,                          icon: <Hotel size={20} className="text-indigo-500" /> },
            ].map(card => (
              <div key={card.label} className="bg-white border border-slate-200 rounded-[24px] p-6">
                <div className="flex items-center gap-2 mb-3">{card.icon}<span className="text-xs font-black text-slate-400 uppercase tracking-widest">{card.label}</span></div>
                <p className="text-2xl font-black text-slate-900">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Bill Overview Card */}
          <div className="bg-white border border-slate-200 rounded-[28px] p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center">
                  <ReceiptText size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">Your Bill</h2>
                  <p className="text-xs text-slate-400">Running total — finalizes at checkout</p>
                </div>
              </div>
              <Link to="/app/guest/bill" className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
                Full Bill <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-500">Room charge ({stay.nights} nights × KES {parseFloat(stay.room_rate || 0).toLocaleString()})</span>
                <span className="font-bold text-slate-900">KES {parseFloat(bill?.room_charges || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-500">Amenities ({amenityBookings.length} item{amenityBookings.length !== 1 ? 's' : ''})</span>
                <span className="font-bold text-slate-900">KES {parseFloat(bill?.amenity_charges || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-lg font-black text-slate-900">Running Total</span>
                <span className="text-2xl font-black text-slate-900">KES {parseFloat(bill?.total_amount || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link to="/app/guest/amenities" className="group bg-white border border-slate-200 rounded-[28px] p-8 hover:border-primary-500/30 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                  <Sparkles size={24} className="text-indigo-600" />
                </div>
                <ChevronRight size={20} className="text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-primary-600 transition-colors">Book Amenities</h3>
              <p className="text-sm text-slate-500">Browse spa, gym, pool and more — added to your bill automatically.</p>
            </Link>

            <Link to="/app/guest/bill" className="group bg-white border border-slate-200 rounded-[28px] p-8 hover:border-primary-500/30 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                  <ReceiptText size={24} className="text-amber-600" />
                </div>
                <ChevronRight size={20} className="text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-primary-600 transition-colors">View Full Bill</h3>
              <p className="text-sm text-slate-500">Itemized breakdown of all room and amenity charges for your stay.</p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default GuestPortal;
