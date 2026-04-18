import React, { useState, useEffect } from 'react';
import { X, User, Mail, Shield, Lock, Loader2, CheckCircle2, AlertCircle, UserPlus, Settings } from 'lucide-react';
import { userService } from '../../services/userService';

const UserModal = ({ isOpen, onClose, user, onSuccess }) => {
  const isEditMode = !!user;
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user',
    password: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, error, success
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isEditMode && user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'user',
        password: '' // Don't pre-fill password in edit mode
      });
    } else {
      setFormData({
        name: '',
        email: '',
        role: 'user',
        password: ''
      });
    }
    setStatus('idle');
    setErrorMessage('');
  }, [user, isEditMode, isOpen]);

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
      const payload = { ...formData };
      
      // Remove password if empty in edit mode (don't update it)
      if (isEditMode && !payload.password) {
        delete payload.password;
      }

      let result;
      if (isEditMode) {
        result = await userService.updateUser(user.id, payload);
      } else {
        if (!payload.password) {
          throw new Error('Personnel credentials (Password) are required for new initializations.');
        }
        result = await userService.createUser(payload);
      }
      
      if (result.success) {
        setStatus('success');
        setTimeout(() => {
          onSuccess && onSuccess(result.data?.user || result.data);
          onClose();
        }, 1500);
      } else {
        throw new Error(result.message || 'Personnel synchronization failed');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message || 'A catastrophic error occurred during personnel registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dynamic Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={!isSubmitting ? onClose : undefined}
      ></div>
      
      {/* Command Center Modal */}
      <div className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white/20">
        
        {/* Intelligence Header */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-900/30">
              {isEditMode ? <Settings size={28} /> : <UserPlus size={28} />}
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none mb-1">
                {isEditMode ? 'Modify Access' : 'New Personnel'}
              </h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Shield size={12} className="text-primary-500" />
                Security Clearance Level: {isEditMode ? user.role : 'Pending'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            disabled={isSubmitting}
            className="w-12 h-12 flex items-center justify-center rounded-2xl text-slate-400 hover:bg-white hover:text-slate-900 transition-all border border-transparent hover:border-slate-100 hover:shadow-sm"
          >
            <X size={24} />
          </button>
        </div>

        {/* Data Matrix Body */}
        <div className="p-8 max-h-[75vh] overflow-y-auto">
          {status === 'success' ? (
            <div className="py-16 text-center animate-in zoom-in-90 fill-mode-both">
              <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-[36px] border border-emerald-100 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/10">
                <CheckCircle2 size={48} strokeWidth={2.5} />
              </div>
              <h4 className="text-3xl font-black text-slate-900 mb-3 uppercase tracking-tighter">Access Authorized</h4>
              <p className="text-slate-500 font-bold max-w-xs mx-auto text-sm leading-relaxed uppercase tracking-wide opacity-70">
                User profile has been successfully integrated into the secure database.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-10">
              {status === 'error' && (
                <div className="p-6 bg-red-50 border border-red-100 rounded-[28px] flex items-start gap-4 text-red-700 text-sm animate-shake">
                  <AlertCircle className="shrink-0 mt-0.5 text-red-500" size={20} />
                  <span className="font-bold uppercase tracking-tight italic">{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="col-span-full">
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Full Identity Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <User size={20} />
                    </div>
                    <input 
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g., Commander Shepard"
                      className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-black text-slate-900 placeholder:text-slate-300 shadow-sm"
                    />
                  </div>
                </div>

                <div className="col-span-full">
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Digital Mailbox</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Mail size={20} />
                    </div>
                    <input 
                      required
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="identity@citadel.com"
                      className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-black text-slate-900 placeholder:text-slate-300 shadow-sm"
                    />
                  </div>
                </div>

                <div className="col-span-full">
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Access Credentials</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                      <Lock size={20} />
                    </div>
                    <input 
                      required={!isEditMode}
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder={isEditMode ? "Leave blank to keep current signature" : "Enter secure passphrase..."}
                      className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-black text-slate-900 placeholder:text-slate-300 shadow-sm"
                    />
                  </div>
                </div>

                <div className="col-span-full">
                   <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Clearance Designation</label>
                   <div className="flex gap-5">
                      {[
                        { id: 'user', label: 'Standard Personnel', icon: <User size={14} /> },
                        { id: 'admin', label: 'System Administrator', icon: <Shield size={14} /> }
                      ].map((roleOption) => (
                        <button
                          key={roleOption.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, role: roleOption.id }))}
                          className={`flex-1 py-5 px-4 rounded-3xl border flex items-center justify-center gap-3 transition-all duration-300 group ${
                            formData.role === roleOption.id 
                             ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/20 scale-105' 
                             : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span className={`${formData.role === roleOption.id ? 'text-primary-400' : 'text-slate-300 group-hover:text-slate-500'} transition-colors`}>
                            {roleOption.icon}
                          </span>
                          <span className="font-black uppercase tracking-tight text-[10px] whitespace-nowrap">{roleOption.label}</span>
                        </button>
                      ))}
                   </div>
                </div>
              </div>

              <div className="pt-8 flex gap-5">
                <button 
                  type="button" 
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 px-8 py-6 border-2 border-slate-100 text-slate-500 rounded-[28px] font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 hover:border-slate-200 disabled:opacity-50 transition-all shadow-sm"
                >
                  Discard Profile
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-[2] bg-primary-600 text-white font-black py-6 rounded-[28px] shadow-2xl shadow-primary-500/30 hover:bg-primary-700 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 transition-all flex items-center justify-center gap-4 uppercase tracking-[0.1em] text-[11px]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={24} className="animate-spin text-white/50" /> Syncing Node...
                    </>
                  ) : (
                    isEditMode ? 'Authorize Modifications' : 'Initialize Personnel'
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

export default UserModal;
