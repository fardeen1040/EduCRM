import React, { useState } from 'react';
import { X, Lock, Check, User, Image } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
];

interface ChangePasswordModalProps {
  onClose: () => void;
  onSubmit: (oldPass: string, newPass: string, newUsername?: string, newAvatar?: string) => void;
  currentUser: { username: string; avatar: string };
  error?: string;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ onClose, onSubmit, currentUser, error }) => {
  const [currentPass, setCurrentPass] = useState('');
  const [newUsername, setNewUsername] = useState(currentUser.username);
  const [newAvatar, setNewAvatar] = useState(currentUser.avatar);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass && newPass !== confirmPass) {
      setLocalError("New passwords don't match");
      return;
    }
    if (newPass && newPass.length < 4) {
      setLocalError("Password must be at least 4 characters");
      return;
    }
    onSubmit(
        currentPass, 
        newPass, 
        newUsername !== currentUser.username ? newUsername : undefined,
        newAvatar !== currentUser.avatar ? newAvatar : undefined
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <User size={18} className="text-slate-500" /> Profile Settings
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-1 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
          {localError && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{localError}</div>}
          
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mb-2">
            <p className="text-xs text-blue-700">Please enter your current password to make changes.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Current Password <span className="text-red-500">*</span></label>
            <input
              type="password"
              value={currentPass}
              onChange={(e) => { setCurrentPass(e.target.value); setLocalError(''); }}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="Required to save changes"
              required
            />
          </div>

          <div className="pt-2 border-t border-slate-100"></div>

          {/* Avatar Selection */}
          <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-500 flex items-center gap-1"><Image size={14}/> Profile Picture</label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                {AVATAR_PRESETS.map((url, idx) => (
                    <button 
                        key={idx}
                        type="button"
                        onClick={() => setNewAvatar(url)}
                        className={`w-12 h-12 rounded-full overflow-hidden border-2 flex-shrink-0 transition-all ${
                            newAvatar === url ? 'border-blue-600 scale-110 shadow-md' : 'border-transparent hover:border-slate-300'
                        }`}
                    >
                        <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                    </button>
                ))}
                </div>
                <input 
                type="text"
                placeholder="Or paste custom image URL..."
                value={newAvatar}
                onChange={e => setNewAvatar(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Username</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">New Password (Optional)</label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => { setNewPass(e.target.value); setLocalError(''); }}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="Leave blank to keep current"
            />
          </div>

          {newPass && (
            <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Confirm New Password</label>
                <input
                type="password"
                value={confirmPass}
                onChange={(e) => { setConfirmPass(e.target.value); setLocalError(''); }}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                required
                />
            </div>
          )}

          <div className="pt-2">
            <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-2"
            >
                <Check size={18} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};