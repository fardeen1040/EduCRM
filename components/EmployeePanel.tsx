import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { UserPlus, Trash2, Shield, User as UserIcon, DollarSign, X, Key, Lock, Pencil, Image } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
];

interface EmployeePanelProps {
  users: User[];
  onAddUser: (user: Omit<User, 'id'>) => void;
  onUpdateUser: (user: User) => void;
  onRemoveUser: (userId: string) => void;
  currentUser: User;
}

export const EmployeePanel: React.FC<EmployeePanelProps> = ({ users, onAddUser, onUpdateUser, onRemoveUser, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    role: 'counselor' as UserRole,
    baseSalary: '',
    username: '',
    password: '',
    avatar: ''
  });

  const openAddModal = () => {
      setEditingUser(null);
      setFormData({ 
          name: '', 
          role: 'counselor', 
          baseSalary: '', 
          username: '', 
          password: '',
          avatar: AVATAR_PRESETS[0]
      });
      setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
      setEditingUser(user);
      setFormData({
          name: user.name,
          role: user.role,
          baseSalary: user.baseSalary.toString(),
          username: user.username,
          password: '', // Leave blank to keep existing
          avatar: user.avatar
      });
      setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Fallback avatar if empty
    const finalAvatar = formData.avatar.trim() || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random&color=fff`;

    if (editingUser) {
        // Update existing user
        const updatedUser: User = {
            ...editingUser,
            name: formData.name,
            role: formData.role,
            baseSalary: Number(formData.baseSalary) || 0,
            username: formData.username,
            // Only update password if a new one is provided
            password: formData.password ? formData.password : editingUser.password,
            avatar: finalAvatar
        };
        onUpdateUser(updatedUser);
    } else {
        // Add new user
        onAddUser({
            name: formData.name,
            role: formData.role,
            baseSalary: Number(formData.baseSalary) || 0,
            username: formData.username,
            password: formData.password,
            avatar: finalAvatar
        });
    }
    
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <UserIcon className="text-blue-600" /> Employee Management
                </h2>
                <p className="text-slate-500 text-sm mt-1">Add, edit, remove, and manage your team members.</p>
            </div>
            <button 
                onClick={openAddModal}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
            >
                <UserPlus size={18} /> Add Employee
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map(user => (
                <div key={user.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:shadow-md transition-all">
                    <div className="p-6 flex items-center gap-4 border-b border-slate-100 bg-slate-50/50">
                        <div className="w-16 h-16 rounded-full bg-slate-100 overflow-hidden border-2 border-white shadow-sm shrink-0">
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">{user.name}</h3>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                                user.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                            }`}>
                                {user.role === 'admin' ? <Shield size={10} /> : <UserIcon size={10} />}
                                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                            </span>
                        </div>
                    </div>
                    <div className="p-6 space-y-3 flex-1">
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 flex items-center gap-2"><DollarSign size={14}/> Base Salary</span>
                            <span className="font-semibold text-slate-700">₹{user.baseSalary.toLocaleString()}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                             <span className="text-slate-500 flex items-center gap-2"><UserIcon size={14}/> Username</span>
                             <span className="text-slate-700 font-medium">{user.username}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                             <span className="text-slate-500">Employee ID</span>
                             <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-600 font-mono">{user.id}</code>
                         </div>
                    </div>
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                         <button 
                            onClick={() => openEditModal(user)}
                            className="text-slate-500 hover:text-blue-600 text-sm font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-blue-50 transition-colors"
                        >
                            <Pencil size={16} /> Edit
                        </button>
                        {user.id === currentUser.id ? (
                            <span className="text-xs text-slate-400 italic py-1 px-2 flex items-center">Current User</span>
                        ) : (
                            <button 
                                onClick={() => {
                                    if(window.confirm(`Are you sure you want to remove ${user.name}? This cannot be undone.`)) {
                                        onRemoveUser(user.id);
                                    }
                                }}
                                className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-red-50 transition-colors"
                            >
                                <Trash2 size={16} /> Remove
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>

        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in max-h-[90vh] overflow-y-auto">
                     <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                        <h2 className="text-lg font-bold text-slate-800">{editingUser ? 'Edit Employee' : 'Add New Employee'}</h2>
                        <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-1 rounded-full transition-colors">
                            <X size={20} />
                        </button>
                     </div>
                     <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {/* Avatar Selection */}
                        <div className="space-y-2">
                             <label className="block text-xs font-semibold text-slate-500 flex items-center gap-1"><Image size={14}/> Profile Picture</label>
                             <div className="flex gap-2 overflow-x-auto pb-2">
                                {AVATAR_PRESETS.map((url, idx) => (
                                    <button 
                                        key={idx}
                                        type="button"
                                        onClick={() => setFormData({...formData, avatar: url})}
                                        className={`w-12 h-12 rounded-full overflow-hidden border-2 flex-shrink-0 transition-all ${
                                            formData.avatar === url ? 'border-blue-600 scale-110 shadow-md' : 'border-transparent hover:border-slate-300'
                                        }`}
                                    >
                                        <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                             </div>
                             <input 
                                type="text"
                                placeholder="Or paste custom image URL..."
                                value={formData.avatar}
                                onChange={e => setFormData({...formData, avatar: e.target.value})}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                             />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Full Name</label>
                            <input 
                                type="text"
                                required
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                placeholder="e.g. John Doe"
                            />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Role</label>
                                <select
                                    value={formData.role}
                                    onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                                >
                                    <option value="counselor">Counselor</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Base Salary (₹)</label>
                                <input 
                                    type="number"
                                    required
                                    min="0"
                                    value={formData.baseSalary}
                                    onChange={e => setFormData({...formData, baseSalary: e.target.value})}
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                    placeholder="50000"
                                />
                            </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                             <p className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1"><Key size={14} className="text-blue-500"/> Login Credentials</p>
                             <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Username</label>
                                    <input 
                                        type="text"
                                        required
                                        value={formData.username}
                                        onChange={e => setFormData({...formData, username: e.target.value})}
                                        className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                        placeholder="e.g. johndoe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                                        {editingUser ? 'New Password (Optional)' : 'Password'}
                                    </label>
                                    <div className="relative">
                                        <input 
                                            type="text"
                                            required={!editingUser}
                                            value={formData.password}
                                            onChange={e => setFormData({...formData, password: e.target.value})}
                                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono"
                                            placeholder={editingUser ? "Leave blank to keep current" : "Initial password"}
                                        />
                                        <Lock size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                                    </div>
                                    {editingUser && <p className="text-[10px] text-slate-400 mt-1">Only enter a value if you want to reset the user's password.</p>}
                                </div>
                             </div>
                        </div>

                        <div className="pt-2">
                            <button 
                                type="submit"
                                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-2"
                            >
                                {editingUser ? <Pencil size={18} /> : <UserPlus size={18} />} 
                                {editingUser ? 'Update Employee' : 'Create Employee'}
                            </button>
                        </div>
                     </form>
                </div>
            </div>
        )}
    </div>
  );
};