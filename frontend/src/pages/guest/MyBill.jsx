import React, { useState, useEffect } from 'react';
import { accommodationService } from '../../services/accommodationService';
import { ReceiptText, BedDouble, Sparkles, Loader2, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

const MyBill = () => {
  const [data, setData]       = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        // First get active stay, then its bill
        const staysRes = await accommodationService.getStays({ status: 'active' });
        const activeStay = staysRes?.data?.[0] || null;

        if (!activeStay) {
          // Check for recently checked-out stay
          const allStays = await accommodationService.getStays();
          const latest = allStays?.data?.[0] || null;
          if (latest) {
            const billRes = await accommodationService.getBill(latest.id);
            setData(billRes?.data || null);
          }
          return;
        }

        const billRes = await accommodationService.getBill(activeStay.id);
        setData(billRes?.data || null);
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
        <p className="text-slate-400 font-medium animate-pulse">Loading your bill...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-100 rounded-[24px] flex items-center gap-4 text-red-700">
        <AlertCircle size={24} /><p className="font-semibold">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200">
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
          <ReceiptText size={40} className="text-slate-300" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No Bill Available</h3>
        <p className="text-slate-400 text-sm">Your bill will appear here once you have an active stay.</p>
      </div>
    );
  }

  const { stay, bill, amenityBookings } = data;
  const isSettled = bill?.status === 'settled';

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">My Bill</h1>
          <p className="text-slate-500 mt-1 text-sm">Stay #{stay?.id} · Room {stay?.room_number}</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-black uppercase tracking-widest
          ${isSettled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
          {isSettled ? <CheckCircle2 size={16} /> : <Clock size={16} />}
          {bill?.status}
        </div>
      </div>

      {/* Stay Summary */}
      <div className="bg-white border border-slate-200 rounded-[28px] p-8">
        <h2 className="text-lg font-black text-slate-900 mb-5">Stay Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[
            { label: 'Room',        value: `${stay?.room_number} (${stay?.room_type})` },
            { label: 'Nights',      value: stay?.nights },
            { label: 'Check-In',    value: stay?.check_in_date?.split('T')[0] },
            { label: 'Check-Out',   value: stay?.check_out_date?.split('T')[0] },
          ].map(item => (
            <div key={item.label}>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">{item.label}</p>
              <p className="font-black text-slate-900">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Itemized Bill */}
      <div className="bg-white border border-slate-200 rounded-[28px] overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex items-center gap-3">
          <ReceiptText size={20} className="text-slate-400" />
          <h2 className="text-lg font-black text-slate-900">Itemized Charges</h2>
        </div>

        <div className="p-8 space-y-1">
          {/* Room charge row */}
          <div className="flex items-center justify-between py-4 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                <BedDouble size={18} className="text-slate-500" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Room {stay?.room_number} — Accommodation</p>
                <p className="text-xs text-slate-400 mt-0.5">{stay?.nights} night{stay?.nights !== 1 ? 's' : ''} × KES {parseFloat(stay?.room_rate || 0).toLocaleString()} per night</p>
              </div>
            </div>
            <p className="font-black text-slate-900 text-lg">KES {parseFloat(bill?.room_charges || 0).toLocaleString()}</p>
          </div>

          {/* Amenity rows */}
          {amenityBookings?.length > 0 && (
            <>
              <div className="pt-4 pb-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Sparkles size={12} /> Amenity Charges
                </p>
              </div>
              {amenityBookings.map(ab => (
                <div key={ab.id} className="flex items-center justify-between py-3 border-b border-slate-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                      <Sparkles size={16} className="text-indigo-500" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{ab.amenity_name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {ab.quantity} × KES {parseFloat(ab.unit_price).toLocaleString()} {ab.amenity_unit}
                        {ab.booked_for && ` · ${new Date(ab.booked_for).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900">KES {parseFloat(ab.total_price).toLocaleString()}</p>
                    <span className={`text-[10px] font-black uppercase tracking-wider
                      ${ab.status === 'confirmed' ? 'text-emerald-600' : ab.status === 'cancelled' ? 'text-red-500' : 'text-amber-600'}`}>
                      {ab.status}
                    </span>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Total */}
          <div className="pt-6 mt-2">
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Amount Due</p>
                <p className="text-xs text-slate-500 mt-0.5">{isSettled ? `Settled on ${new Date(bill.settled_at).toLocaleString()}` : 'Payable on checkout'}</p>
              </div>
              <p className="text-3xl font-black">KES {parseFloat(bill?.total_amount || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyBill;
