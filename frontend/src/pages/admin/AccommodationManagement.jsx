import React, { useState, useEffect, useCallback } from 'react';
import { accommodationService } from '../../services/accommodationService';
import {
  BedDouble, Plus, Loader2, AlertCircle, X, CheckCircle,
  Users, Star, Edit3, Trash2, LogIn, LogOut, ReceiptText,
  Hotel, ChevronRight, Search, ClipboardList, Sparkles, CheckCircle2, XCircle
} from 'lucide-react';

const ROOM_TYPES = ['single', 'double', 'suite', 'deluxe', 'family'];
const STATUS_COLORS = {
  available:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  occupied:    'bg-amber-50  text-amber-700  border-amber-200',
  maintenance: 'bg-red-50    text-red-700    border-red-200',
};
const STAY_STATUS_COLORS = {
  active:       'bg-emerald-50 text-emerald-700 border-emerald-200',
  checked_out:  'bg-slate-50   text-slate-500   border-slate-200',
  cancelled:    'bg-red-50     text-red-700     border-red-200',
};

// ─────────────────────────────────────────────
const AccommodationManagement = () => {
  const [activeTab, setActiveTab] = useState('rooms');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Tab Navigation */}
      <div className="bg-white border border-slate-200 rounded-[28px] p-2 flex gap-2">
        {[
          { id: 'rooms',   label: 'Hotel Rooms',   icon: <Hotel size={18} /> },
          { id: 'checkin', label: 'Guest Check-In', icon: <LogIn size={18} /> },
          { id: 'stays',   label: 'Active Stays',   icon: <ClipboardList size={18} /> },
          { id: 'amenities', label: 'Amenity Requests', icon: <Sparkles size={18} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-[20px] font-bold text-sm transition-all
              ${activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/15'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'rooms'   && <RoomsTab />}
      {activeTab === 'checkin' && <CheckInTab />}
      {activeTab === 'stays'   && <StaysTab />}
      {activeTab === 'amenities' && <AmenityRequestsTab />}
    </div>
  );
};

// ─────────────────────────────────────────────
// TAB 1: HOTEL ROOMS CRUD
// ─────────────────────────────────────────────
const RoomsTab = () => {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]   = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({
    room_number: '', room_type: 'single', floor: 1,
    price_per_night: '', capacity: 2, description: '',
    features: '', status: 'available'
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await accommodationService.getRooms();
      setRooms(res?.data || []);
    } catch (e) { setError(e.message); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ room_number: '', room_type: 'single', floor: 1, price_per_night: '', capacity: 2, description: '', features: '', status: 'available' });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (room) => {
    setEditTarget(room);
    const features = Array.isArray(room.features) ? room.features.join(', ') : (room.features || '');
    setForm({ ...room, features, price_per_night: room.price_per_night });
    setFormError('');
    setShowForm(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...form,
        floor: parseInt(form.floor),
        capacity: parseInt(form.capacity),
        price_per_night: parseFloat(form.price_per_night),
        features: form.features ? form.features.split(',').map(f => f.trim()).filter(Boolean) : []
      };
      if (editTarget) {
        await accommodationService.updateRoom(editTarget.id, payload);
      } else {
        await accommodationService.createRoom(payload);
      }
      setShowForm(false);
      load();
    } catch (e) { setFormError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room? This cannot be undone.')) return;
    try {
      await accommodationService.deleteRoom(id);
      load();
    } catch (e) { setError(e.message); }
  };

  if (isLoading) return <LoadingSpinner label="Loading rooms..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Hotel Rooms</h2>
          <p className="text-sm text-slate-500 mt-1">{rooms.length} room{rooms.length !== 1 ? 's' : ''} in inventory</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-bold hover:shadow-xl hover:shadow-slate-900/10 transition-all">
          <Plus size={18} /> Add Room
        </button>
      </div>

      {error && <ErrorBanner message={error} />}

      {rooms.length === 0 ? (
        <EmptyState icon={<BedDouble size={40} className="text-slate-300" />} title="No rooms yet" body="Add your first accommodation room to get started." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {rooms.map(room => (
            <div key={room.id} className="bg-white rounded-[28px] border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col">
              <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative">
                <BedDouble size={48} className="text-white/20" />
                <span className="absolute top-4 left-4 bg-white/10 backdrop-blur text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
                  Floor {room.floor}
                </span>
                <span className={`absolute top-4 right-4 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border ${STATUS_COLORS[room.status]}`}>
                  {room.status}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Room {room.room_number}</p>
                    <h3 className="text-xl font-black text-slate-900 capitalize">{room.room_type}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 font-medium">per night</p>
                    <p className="text-xl font-black text-slate-900">KES {parseFloat(room.price_per_night).toLocaleString()}</p>
                  </div>
                </div>

                {room.description && (
                  <p className="text-sm text-slate-500 leading-relaxed mb-4 line-clamp-2">{room.description}</p>
                )}

                <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
                  <Users size={14} /> <span className="font-semibold">{room.capacity} guest{room.capacity !== 1 ? 's' : ''}</span>
                </div>

                {Array.isArray(room.features) && room.features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {room.features.slice(0, 3).map((f, i) => (
                      <span key={i} className="text-[10px] font-black uppercase tracking-wider bg-slate-50 text-slate-500 border border-slate-100 px-2 py-1 rounded-lg">{f}</span>
                    ))}
                    {room.features.length > 3 && (
                      <span className="text-[10px] font-black uppercase tracking-wider bg-slate-50 text-slate-400 px-2 py-1 rounded-lg">+{room.features.length - 3}</span>
                    )}
                  </div>
                )}

                <div className="mt-auto pt-4 border-t border-slate-100 flex gap-3">
                  <button onClick={() => openEdit(room)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors">
                    <Edit3 size={14} /> Edit
                  </button>
                  <button onClick={() => handleDelete(room.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-red-50 border border-red-100 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Form Modal */}
      {showForm && (
        <Modal onClose={() => setShowForm(false)} title={editTarget ? 'Edit Room' : 'Add New Room'}>
          <div className="space-y-4">
            {formError && <ErrorBanner message={formError} />}
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Room Number *">
                <input className={inputCls} value={form.room_number} onChange={e => setForm(f => ({...f, room_number: e.target.value}))} placeholder="e.g. 101" />
              </FormField>
              <FormField label="Floor">
                <input type="number" className={inputCls} value={form.floor} min={1} onChange={e => setForm(f => ({...f, floor: e.target.value}))} />
              </FormField>
              <FormField label="Room Type *">
                <select className={inputCls} value={form.room_type} onChange={e => setForm(f => ({...f, room_type: e.target.value}))}>
                  {ROOM_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </FormField>
              <FormField label="Capacity (guests)">
                <input type="number" className={inputCls} value={form.capacity} min={1} onChange={e => setForm(f => ({...f, capacity: e.target.value}))} />
              </FormField>
              <FormField label="Price Per Night (KES) *">
                <input type="number" className={inputCls} value={form.price_per_night} min={0} onChange={e => setForm(f => ({...f, price_per_night: e.target.value}))} placeholder="e.g. 5000" />
              </FormField>
              <FormField label="Status">
                <select className={inputCls} value={form.status} onChange={e => setForm(f => ({...f, status: e.target.value}))}>
                  <option value="available">Available</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </FormField>
            </div>
            <FormField label="Description">
              <textarea className={inputCls + ' resize-none'} rows={2} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Brief room description..." />
            </FormField>
            <FormField label="Features (comma-separated)">
              <input className={inputCls} value={form.features} onChange={e => setForm(f => ({...f, features: e.target.value}))} placeholder="e.g. WiFi, AC, TV, Mini-bar" />
            </FormField>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
              {saving ? 'Saving...' : editTarget ? 'Update Room' : 'Create Room'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// TAB 2: GUEST CHECK-IN
// ─────────────────────────────────────────────
const CheckInTab = () => {
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [form, setForm] = useState({
    guest_name: '', guest_email: '', room_id: '',
    check_in_date: '', check_out_date: '', notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    accommodationService.getRooms({ status: 'available' })
      .then(res => setAvailableRooms(res?.data || []))
      .catch(() => {})
      .finally(() => setLoadingRooms(false));
  }, []);

  const nights = (() => {
    if (!form.check_in_date || !form.check_out_date) return 0;
    const diff = new Date(form.check_out_date) - new Date(form.check_in_date);
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  })();

  const selectedRoom = availableRooms.find(r => r.id === parseInt(form.room_id));
  const estimatedTotal = selectedRoom ? nights * parseFloat(selectedRoom.price_per_night) : 0;

  const handleCheckIn = async () => {
    setSaving(true);
    setError('');
    setResult(null);
    try {
      const res = await accommodationService.checkIn({
        ...form,
        room_id: parseInt(form.room_id)
      });
      setResult(res?.data);
      setForm({ guest_name: '', guest_email: '', room_id: '', check_in_date: '', check_out_date: '', notes: '' });
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Guest Check-In</h2>
        <p className="text-sm text-slate-500 mt-1">Creates the guest account and generates a bill automatically</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[24px] p-6 space-y-3">
          <div className="flex items-center gap-3 text-emerald-700 font-black text-lg">
            <CheckCircle size={24} /> Check-In Successful — Stay #{result.stay?.id}
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-emerald-600 font-bold">Guest Name</p><p className="font-semibold text-slate-900">{result.guest?.name}</p></div>
            <div><p className="text-emerald-600 font-bold">Guest Email</p><p className="font-semibold text-slate-900">{result.guest?.email}</p></div>
            <div><p className="text-emerald-600 font-bold">Room</p><p className="font-semibold text-slate-900">{result.stay?.room_number}</p></div>
            <div><p className="text-emerald-600 font-bold">Nights</p><p className="font-semibold text-slate-900">{result.stay?.nights}</p></div>
            <div><p className="text-emerald-600 font-bold">Room Charges</p><p className="font-semibold text-slate-900">KES {parseFloat(result.stay?.room_rate * result.stay?.nights || 0).toLocaleString()}</p></div>
            <div><p className="text-emerald-600 font-bold">Bill Status</p><p className="font-semibold text-slate-900">OPEN</p></div>
          </div>
          {result.guest?.tempPassword && (
            <div className="bg-white border border-emerald-100 rounded-2xl p-4 mt-2">
              <p className="text-emerald-700 font-black text-sm mb-1">🔑 Guest Account Created — Share credentials:</p>
              <p className="text-slate-700 text-sm"><span className="font-bold">Email:</span> {result.guest.email}</p>
              <p className="text-slate-700 text-sm"><span className="font-bold">Temp Password:</span> <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">{result.guest.tempPassword}</span></p>
              <p className="text-xs text-slate-400 mt-1">Guest should change password on first login.</p>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[28px] p-8 space-y-5">
          <h3 className="font-black text-slate-900 text-lg">Guest & Stay Details</h3>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Guest Full Name *">
              <input className={inputCls} value={form.guest_name} onChange={e => setForm(f => ({...f, guest_name: e.target.value}))} placeholder="John Doe" />
            </FormField>
            <FormField label="Guest Email *">
              <input type="email" className={inputCls} value={form.guest_email} onChange={e => setForm(f => ({...f, guest_email: e.target.value}))} placeholder="guest@example.com" />
            </FormField>
          </div>

          <FormField label="Assign Room *">
            {loadingRooms ? (
              <div className="flex items-center gap-2 text-slate-400 py-3"><Loader2 className="animate-spin" size={16} /> Loading available rooms...</div>
            ) : (
              <select className={inputCls} value={form.room_id} onChange={e => setForm(f => ({...f, room_id: e.target.value}))}>
                <option value="">— Select a room —</option>
                {availableRooms.map(room => (
                  <option key={room.id} value={room.id}>
                    Room {room.room_number} · {room.room_type} · KES {parseFloat(room.price_per_night).toLocaleString()}/night · Floor {room.floor}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Check-In Date *">
              <input type="date" className={inputCls} value={form.check_in_date} min={new Date().toISOString().split('T')[0]} onChange={e => setForm(f => ({...f, check_in_date: e.target.value}))} />
            </FormField>
            <FormField label="Check-Out Date *">
              <input type="date" className={inputCls} value={form.check_out_date} min={form.check_in_date || new Date().toISOString().split('T')[0]} onChange={e => setForm(f => ({...f, check_out_date: e.target.value}))} />
            </FormField>
          </div>

          <FormField label="Notes (optional)">
            <textarea className={inputCls + ' resize-none'} rows={2} value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Special requests, arrival time, etc..." />
          </FormField>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-[28px] p-6">
            <h3 className="font-black text-lg mb-4">Stay Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Room</span><span className="font-bold">{selectedRoom ? `${selectedRoom.room_number} (${selectedRoom.room_type})` : '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Nights</span><span className="font-bold">{nights || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Rate/night</span><span className="font-bold">{selectedRoom ? `KES ${parseFloat(selectedRoom.price_per_night).toLocaleString()}` : '—'}</span></div>
              <div className="border-t border-white/10 pt-3 flex justify-between"><span className="text-slate-300 font-bold">Estimated Total</span><span className="text-xl font-black">{estimatedTotal > 0 ? `KES ${estimatedTotal.toLocaleString()}` : '—'}</span></div>
            </div>
          </div>

          <button
            onClick={handleCheckIn}
            disabled={saving || !form.guest_name || !form.guest_email || !form.room_id || !form.check_in_date || !form.check_out_date || nights < 1}
            className="w-full bg-emerald-600 text-white font-black py-5 rounded-[20px] hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 text-lg shadow-xl shadow-emerald-600/20"
          >
            {saving ? <Loader2 className="animate-spin" size={22} /> : <LogIn size={22} />}
            {saving ? 'Checking In...' : 'Check In Guest'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// TAB 3: ACTIVE STAYS — admin view
// ─────────────────────────────────────────────
const StaysTab = () => {
  const [stays, setStays] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]   = useState('');
  const [filter, setFilter] = useState('');
  const [checkingOut, setCheckingOut] = useState(null);
  const [billModal, setBillModal] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await accommodationService.getStays();
      setStays(res?.data || []);
    } catch (e) { setError(e.message); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCheckOut = async (stayId) => {
    if (!window.confirm('Confirm checkout? The bill will be finalized and settlement recorded.')) return;
    setCheckingOut(stayId);
    try {
      await accommodationService.checkOut(stayId);
      load();
    } catch (e) { setError(e.message); }
    finally { setCheckingOut(null); }
  };

  const handleViewBill = async (stayId) => {
    try {
      const res = await accommodationService.getBill(stayId);
      setBillModal(res?.data);
    } catch (e) { setError(e.message); }
  };

  const filteredStays = stays.filter(s =>
    s.guest_name?.toLowerCase().includes(filter.toLowerCase()) ||
    s.guest_email?.toLowerCase().includes(filter.toLowerCase()) ||
    s.room_number?.toLowerCase().includes(filter.toLowerCase())
  );

  if (isLoading) return <LoadingSpinner label="Loading stays..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Guest Stays</h2>
          <p className="text-sm text-slate-500 mt-1">{stays.filter(s => s.status === 'active').length} active stay{stays.filter(s => s.status === 'active').length !== 1 ? 's' : ''}</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input className="pl-10 pr-4 py-3 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 bg-white" placeholder="Search by guest or room..." value={filter} onChange={e => setFilter(e.target.value)} />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {filteredStays.length === 0 ? (
        <EmptyState icon={<ClipboardList size={40} className="text-slate-300" />} title="No stays found" body="Check-in a guest from the Check-In tab to get started." />
      ) : (
        <div className="bg-white rounded-[28px] border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Stay #','Guest','Room','Check-In','Check-Out','Nights','Total','Status','Actions'].map(h => (
                  <th key={h} className="px-5 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStays.map(stay => (
                <tr key={stay.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-4 font-black text-slate-900">#{stay.id}</td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-900">{stay.guest_name}</p>
                    <p className="text-xs text-slate-400">{stay.guest_email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-900">Room {stay.room_number}</p>
                    <p className="text-xs text-slate-400 capitalize">{stay.room_type}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600 font-medium">{stay.check_in_date?.split('T')[0]}</td>
                  <td className="px-5 py-4 text-slate-600 font-medium">{stay.check_out_date?.split('T')[0]}</td>
                  <td className="px-5 py-4 font-bold text-slate-900 text-center">{stay.nights}</td>
                  <td className="px-5 py-4 font-black text-slate-900">KES {parseFloat(stay.total_amount || 0).toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-lg border ${STAY_STATUS_COLORS[stay.status]}`}>
                      {stay.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleViewBill(stay.id)} className="flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors">
                        <ReceiptText size={12} /> Bill
                      </button>
                      {stay.status === 'active' && (
                        <button onClick={() => handleCheckOut(stay.id)} disabled={checkingOut === stay.id} className="flex items-center gap-1 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-3 py-1.5 rounded-lg transition-colors">
                          {checkingOut === stay.id ? <Loader2 size={12} className="animate-spin" /> : <LogOut size={12} />}
                          Checkout
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {billModal && <BillModal data={billModal} onClose={() => setBillModal(null)} />}
    </div>
  );
};

// ─────────────────────────────────────────────
// TAB 4: AMENITY REQUESTS
// ─────────────────────────────────────────────
const AmenityRequestsTab = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await accommodationService.getAllAmenityBookings();
      setBookings(res?.data || []);
    } catch (e) { setError(e.message); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUpdate = async (id, status) => {
    setUpdating(id);
    try {
      await accommodationService.updateAmenityBookingStatus(id, status);
      load();
    } catch (e) { setError(e.message); }
    finally { setUpdating(null); }
  };

  if (isLoading) return <LoadingSpinner label="Loading amenity requests..." />;

  const pending = bookings.filter(b => b.status === 'pending');
  const processed = bookings.filter(b => b.status !== 'pending');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Amenity Requests</h2>
        <p className="text-sm text-slate-500 mt-1">{pending.length} pending request{pending.length !== 1 ? 's' : ''}</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {pending.length === 0 && processed.length === 0 ? (
        <EmptyState icon={<Sparkles size={40} className="text-slate-300" />} title="No amenity requests" body="When guests book amenities like Spa or Gym, they will appear here." />
      ) : (
        <div className="space-y-8">
          {pending.length > 0 && (
            <div>
              <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Pending Approvals</h3>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {pending.map(book => (
                  <div key={book.id} className="bg-white rounded-[24px] border border-amber-200 p-6 shadow-sm flex flex-col hover:shadow-md hover:border-amber-300 transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                          <Sparkles size={18} className="text-indigo-500" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{book.amenity_name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{book.quantity} × KES {parseFloat(book.unit_price).toLocaleString()} • {book.booked_for ? new Date(book.booked_for).toLocaleDateString() : 'Flexible'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-slate-900">KES {parseFloat(book.total_price).toLocaleString()}</p>
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-1 rounded-md">{book.status}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 mb-4 text-sm flex gap-4 text-slate-600">
                      <div><p className="text-[10px] font-bold text-slate-400 uppercase">Guest</p><p className="font-semibold text-slate-900">{book.guest_name}</p></div>
                      <div><p className="text-[10px] font-bold text-slate-400 uppercase">Room</p><p className="font-semibold text-slate-900">{book.room_number}</p></div>
                      {book.notes && <div className="flex-1"><p className="text-[10px] font-bold text-slate-400 uppercase">Notes</p><p className="truncate italic text-slate-500">"{book.notes}"</p></div>}
                    </div>

                    <div className="mt-auto flex gap-3">
                      <button onClick={() => handleUpdate(book.id, 'cancelled')} disabled={updating === book.id} className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-white border border-red-100 text-red-600 rounded-xl font-bold text-sm hover:bg-red-50 disabled:opacity-50 transition-colors">
                        <XCircle size={16} /> Reject
                      </button>
                      <button onClick={() => handleUpdate(book.id, 'confirmed')} disabled={updating === book.id} className="flex-[2] flex items-center justify-center gap-1.5 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-lg shadow-emerald-600/20">
                        {updating === book.id ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                        Approve & Bill
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {processed.length > 0 && (
            <div>
              <h3 className="text-lg font-black text-slate-900 mb-4 text-slate-400">Processed Requests</h3>
              <div className="bg-white rounded-[24px] border border-slate-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Guest / Room</th>
                      <th className="px-5 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amenity</th>
                      <th className="px-5 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                      <th className="px-5 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {processed.map(book => (
                      <tr key={book.id}>
                        <td className="px-5 py-3">
                          <p className="font-bold text-slate-900">{book.guest_name}</p>
                          <p className="text-xs text-slate-400">Room {book.room_number}</p>
                        </td>
                        <td className="px-5 py-3 font-semibold text-slate-700">{book.amenity_name} <span className="text-xs text-slate-400 ml-1">(× {book.quantity})</span></td>
                        <td className="px-5 py-3 font-black text-slate-900">KES {parseFloat(book.total_price).toLocaleString()}</td>
                        <td className="px-5 py-3">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md ${book.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                            {book.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// BILL MODAL — quick view from stays tab
// ─────────────────────────────────────────────
const BillModal = ({ data, onClose }) => {
  const { stay, bill, amenityBookings } = data;
  return (
    <Modal onClose={onClose} title={`Bill — Stay #${stay?.id}`}>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <InfoPair label="Guest"   value={stay?.guest_name} />
          <InfoPair label="Room"    value={`Room ${stay?.room_number} (${stay?.room_type})`} />
          <InfoPair label="Check-In" value={stay?.check_in_date?.split('T')[0]} />
          <InfoPair label="Check-Out" value={stay?.check_out_date?.split('T')[0]} />
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Room ({stay?.nights} nights × KES {parseFloat(stay?.room_rate || 0).toLocaleString()})</span><span className="font-bold">KES {parseFloat(bill?.room_charges || 0).toLocaleString()}</span></div>
          {amenityBookings?.length > 0 && (
            <>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest pt-2">Amenities</div>
              {amenityBookings.map(ab => (
                <div key={ab.id} className="flex justify-between text-slate-600">
                  <span>{ab.amenity_name} × {ab.quantity}</span>
                  <span className="font-bold">KES {parseFloat(ab.total_price || 0).toLocaleString()}</span>
                </div>
              ))}
            </>
          )}
          <div className="border-t border-slate-200 pt-2 flex justify-between font-black text-slate-900">
            <span>TOTAL</span>
            <span>KES {parseFloat(bill?.total_amount || 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${bill?.status === 'settled' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {bill?.status}
          </span>
          {bill?.settled_at && <span className="text-xs text-slate-400">Settled: {new Date(bill.settled_at).toLocaleString()}</span>}
        </div>
      </div>
    </Modal>
  );
};

// ─────────────────────────────────────────────
// SHARED COMPONENTS
// ─────────────────────────────────────────────
const Modal = ({ onClose, title, children }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-8 border-b border-slate-100">
        <h2 className="text-2xl font-black text-slate-900">{title}</h2>
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors"><X size={20} /></button>
      </div>
      <div className="p-8">{children}</div>
    </div>
  </div>
);

const FormField = ({ label, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

const inputCls = 'w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all';

const ErrorBanner = ({ message }) => (
  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700">
    <AlertCircle size={18} className="shrink-0" /><p className="font-semibold text-sm">{message}</p>
  </div>
);

const LoadingSpinner = ({ label }) => (
  <div className="min-h-[300px] flex flex-col items-center justify-center gap-4">
    <Loader2 className="text-primary-500 animate-spin" size={40} />
    <p className="text-slate-400 font-medium animate-pulse">{label}</p>
  </div>
);

const EmptyState = ({ icon, title, body }) => (
  <div className="text-center py-20 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200">
    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">{icon}</div>
    <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-400 text-sm max-w-xs mx-auto">{body}</p>
  </div>
);

const InfoPair = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-0.5">{label}</p>
    <p className="font-semibold text-slate-900">{value || '—'}</p>
  </div>
);

export default AccommodationManagement;
