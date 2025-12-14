import React, { useState } from 'react';
import { LeaveRequest, User, LeaveType, LeaveStatus } from '../types';
import { Calendar, CheckCircle, XCircle, Clock, Plus, Filter, FileText, X } from 'lucide-react';

interface LeavePanelProps {
  currentUser: User;
  users: User[];
  requests: LeaveRequest[];
  onRequestLeave: (req: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>) => void;
  onUpdateStatus: (id: string, status: LeaveStatus) => void;
  onDeleteRequest: (id: string) => void;
}

export const LeavePanel: React.FC<LeavePanelProps> = ({ 
  currentUser, 
  users, 
  requests, 
  onRequestLeave, 
  onUpdateStatus,
  onDeleteRequest
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<'All' | LeaveStatus>('All');
  
  // Form State
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    type: 'Casual' as LeaveType,
    reason: ''
  });

  const isAdmin = currentUser.role === 'admin';

  // Filter requests based on role and status filter
  const displayedRequests = requests.filter(req => {
    const matchesUser = isAdmin ? true : req.userId === currentUser.id;
    const matchesFilter = filter === 'All' || req.status === filter;
    return matchesUser && matchesFilter;
  }).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRequestLeave({
        userId: currentUser.id,
        startDate: formData.startDate,
        endDate: formData.endDate || formData.startDate, // Default to single day if end date missing
        type: formData.type,
        reason: formData.reason
    });
    setIsModalOpen(false);
    setFormData({ startDate: '', endDate: '', type: 'Casual', reason: '' });
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';
  const getUserAvatar = (id: string) => users.find(u => u.id === id)?.avatar || '';

  const getDaysCount = (start: string, end: string) => {
      const d1 = new Date(start);
      const d2 = new Date(end);
      const diff = d2.getTime() - d1.getTime();
      return Math.ceil(diff / (1000 * 3600 * 24)) + 1;
  };

  return (
    <div className="space-y-6 animate-fade-in">
       {/* Header */}
       <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
         <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Calendar className="text-indigo-600" /> 
                {isAdmin ? 'Leave Requests Management' : 'My Leave Requests'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
                {isAdmin ? 'Review and manage employee leave applications.' : 'Apply for leaves and track status.'}
            </p>
         </div>
         
         <div className="flex items-center gap-2">
            <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                <select 
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as any)}
                    className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
            >
                <Plus size={18} /> Apply Leave
            </button>
         </div>
      </div>

      {/* Requests List */}
      <div className="grid grid-cols-1 gap-4">
          {displayedRequests.length === 0 ? (
              <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-400">
                  <FileText size={48} className="mx-auto mb-2 opacity-50" />
                  <p>No leave requests found.</p>
              </div>
          ) : (
              displayedRequests.map(req => (
                  <div key={req.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                          
                          {/* User Info (Visible to Admin) */}
                          <div className="flex items-center gap-4 min-w-[200px]">
                              {isAdmin && (
                                <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border border-slate-200 shrink-0">
                                    <img src={getUserAvatar(req.userId)} alt="" className="w-full h-full object-cover"/>
                                </div>
                              )}
                              <div>
                                  {isAdmin && <h4 className="font-bold text-slate-800">{getUserName(req.userId)}</h4>}
                                  <div className="flex items-center gap-2 text-sm text-slate-500">
                                      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                                          req.type === 'Sick' ? 'bg-red-50 text-red-700 border-red-100' :
                                          req.type === 'Casual' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                          'bg-amber-50 text-amber-700 border-amber-100'
                                      }`}>
                                          {req.type} Leave
                                      </span>
                                      <span>•</span>
                                      <span>{getDaysCount(req.startDate, req.endDate)} Days</span>
                                  </div>
                              </div>
                          </div>

                          {/* Date & Reason */}
                          <div className="flex-1">
                              <div className="flex items-center gap-2 text-slate-800 font-medium mb-1">
                                  <Calendar size={16} className="text-slate-400"/>
                                  {new Date(req.startDate).toLocaleDateString()} 
                                  {req.startDate !== req.endDate && ` - ${new Date(req.endDate).toLocaleDateString()}`}
                              </div>
                              <p className="text-sm text-slate-600 italic">"{req.reason}"</p>
                          </div>

                          {/* Status & Actions */}
                          <div className="flex flex-col items-end gap-2 min-w-[150px]">
                              <StatusBadge status={req.status} />
                              <div className="text-xs text-slate-400">Applied: {new Date(req.createdAt).toLocaleDateString()}</div>
                              
                              {isAdmin && req.status === 'Pending' && (
                                  <div className="flex gap-2 mt-1">
                                      <button 
                                        onClick={() => onUpdateStatus(req.id, 'Rejected')}
                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject"
                                      >
                                          <XCircle size={20} />
                                      </button>
                                      <button 
                                        onClick={() => onUpdateStatus(req.id, 'Approved')}
                                        className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Approve"
                                      >
                                          <CheckCircle size={20} />
                                      </button>
                                  </div>
                              )}
                              {!isAdmin && req.status === 'Pending' && (
                                  <button 
                                    onClick={() => onDeleteRequest(req.id)}
                                    className="text-xs text-red-500 hover:underline mt-1"
                                  >
                                      Cancel Request
                                  </button>
                              )}
                          </div>
                      </div>
                  </div>
              ))
          )}
      </div>

      {/* New Request Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
             <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800">Apply for Leave</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Start Date</label>
                            <input 
                                type="date"
                                required
                                value={formData.startDate}
                                onChange={e => setFormData({...formData, startDate: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5">End Date</label>
                            <input 
                                type="date"
                                required
                                min={formData.startDate}
                                value={formData.endDate}
                                onChange={e => setFormData({...formData, endDate: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Leave Type</label>
                        <select 
                            value={formData.type}
                            onChange={e => setFormData({...formData, type: e.target.value as LeaveType})}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                            <option value="Casual">Casual Leave</option>
                            <option value="Sick">Sick Leave</option>
                            <option value="Earned">Earned Leave</option>
                            <option value="Unpaid">Unpaid Leave</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Reason</label>
                        <textarea 
                            required
                            rows={3}
                            value={formData.reason}
                            onChange={e => setFormData({...formData, reason: e.target.value})}
                            placeholder="Please provide a reason for your leave..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                        />
                    </div>

                    <div className="pt-2">
                        <button 
                            type="submit"
                            className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                        >
                            Submit Request
                        </button>
                    </div>
                </form>
             </div>
          </div>
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: LeaveStatus }> = ({ status }) => {
    const styles = {
        'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
        'Approved': 'bg-green-100 text-green-700 border-green-200',
        'Rejected': 'bg-red-100 text-red-700 border-red-200',
    };

    const icons = {
        'Pending': <Clock size={12} />,
        'Approved': <CheckCircle size={12} />,
        'Rejected': <XCircle size={12} />
    };

    return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${styles[status]}`}>
            {icons[status]} {status}
        </span>
    );
};
