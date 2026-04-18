import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import { Users as UsersIcon, UserPlus, Mail, Shield, Trash2, Edit2, Loader2, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import UserModal from '../../components/modals/UserModal';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await userService.getAllUsers();
      setUsers(response.success ? (response.data?.users || []) : []);
    } catch (err) {
      setError('Unreachable backend. Please audit your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you absolutely sure you want to delete user "${name}"? This action is irreversible.`)) return;
    
    try {
      const response = await userService.deleteUser(id);
      if (response.success) {
        fetchUsers();
      } else {
        alert(response.message || 'Deletion failed.');
      }
    } catch (err) {
      alert(err.message || 'Deletion failed.');
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleModalSuccess = () => {
    fetchUsers();
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 font-medium">Scanning personnel database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20">
              <UsersIcon size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1">User Directory</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Internal Access Control</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-4xl font-black text-slate-900 leading-none">{users.length}</span>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Personnels</p>
          </div>
        </div>

        <button 
          onClick={handleAdd}
          className="bg-primary-600 text-white rounded-[32px] p-8 flex items-center justify-center gap-3 hover:bg-primary-700 transition-all group shadow-xl shadow-primary-500/20"
        >
          <UserPlus size={32} className="group-hover:scale-110 transition-transform" />
          <span className="text-xl font-black uppercase tracking-tight leading-none">Add New User</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-6 rounded-[28px] border border-slate-200 shadow-sm">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, email, or role..." 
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

      {/* Users Table / List */}
      <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
        {filteredUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Personnel</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Access Level</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined Date</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 border border-slate-200 group-hover:border-primary-500/20 transition-all overflow-hidden">
                          <span className="font-black text-lg text-slate-400 uppercase leading-none">{user.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-black text-slate-900 group-hover:text-primary-600 transition-colors leading-none mb-1 text-lg">{user.name}</p>
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Mail size={12} />
                            <span className="text-xs font-bold tracking-tight lowercase">{user.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${user.role === 'admin' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                        <Shield size={12} />
                        {user.role}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-slate-500 tracking-tight">{new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(user)}
                          className="p-3 text-slate-400 hover:text-primary-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 shadow-sm shadow-transparent hover:shadow-primary-500/5"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(user.id, user.name)}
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
              <UsersIcon size={40} className="text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight leading-none">Database Empty</h3>
            <p className="text-slate-500 max-w-sm mx-auto font-medium">No personnels match your current search parameters. Clear filters to see all entries.</p>
          </div>
        )}
      </div>

      <UserModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={selectedUser}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
};

export default Users;
