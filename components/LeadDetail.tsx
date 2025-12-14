import React, { useState, useEffect, useMemo } from 'react';
import { Lead, CallLog, User } from '../types';
import { generateCallScript, summarizeCallHistory } from '../services/gemini';
import { X, Phone, Calendar, MapPin, BookOpen, Clock, BrainCircuit, History, Plus, FileText, User as UserIcon, Shield, Bell, Trash2, Pencil, Mail, School, ArrowUp, ArrowDown, BellRing, ChevronRight } from 'lucide-react';

interface LeadDetailProps {
  lead: Lead;
  logs: CallLog[];
  onClose: () => void;
  onAddLog: (log: Omit<CallLog, 'id'>) => void;
  onUpdateStatus: (leadId: string, status: Lead['status']) => void;
  onUpdateAssignment: (leadId: string, counselorId: string) => void;
  onSetReminder: (leadId: string, date: string | null) => void;
  onDelete: (id: string) => void;
  onEdit: (lead: Lead) => void;
  users: User[];
  canReassign: boolean;
}

export const LeadDetail: React.FC<LeadDetailProps> = ({ 
  lead, 
  logs, 
  onClose, 
  onAddLog, 
  onUpdateStatus, 
  onUpdateAssignment,
  onSetReminder,
  onDelete,
  onEdit,
  users,
  canReassign
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'history' | 'script'>('info');
  const [script, setScript] = useState<string>('');
  const [loadingScript, setLoadingScript] = useState(false);
  const [summary, setSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  
  // New Log State
  const [newLogNote, setNewLogNote] = useState('');
  const [newLogOutcome, setNewLogOutcome] = useState<CallLog['outcome']>('Connected');
  const [newLogDuration, setNewLogDuration] = useState('5 mins');

  useEffect(() => {
    // Reset AI states when lead changes
    setScript('');
    setSummary('');
  }, [lead.id]);

  const handleGenerateScript = async () => {
    setLoadingScript(true);
    const result = await generateCallScript(lead);
    setScript(result);
    setLoadingScript(false);
  };

  const handleGenerateSummary = async () => {
    setLoadingSummary(true);
    const result = await summarizeCallHistory(logs, lead.name);
    setSummary(result);
    setLoadingSummary(false);
  };

  const submitLog = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog({
      leadId: lead.id,
      timestamp: new Date().toISOString(),
      duration: newLogDuration,
      notes: newLogNote,
      outcome: newLogOutcome,
    });
    setNewLogNote('');
    setActiveTab('history');
  };

  const assignedUser = users.find(u => u.id === lead.assignedTo);

  // Helper to format ISO date to local datetime-local string input
  const formatForInput = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    // Adjust to local timezone for the input value
    const local = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
    return local.toISOString().slice(0, 16);
  };

  const handleReminderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val) {
        onSetReminder(lead.id, new Date(val).toISOString());
    } else {
        onSetReminder(lead.id, null);
    }
  };

  const setQuickReminder = (type: '1hr' | 'tomorrow' | 'nextWeek') => {
    const now = new Date();
    const target = new Date(now);
    
    if (type === '1hr') {
        target.setHours(target.getHours() + 1);
        target.setMinutes(0); // Clean minute start
    } else if (type === 'tomorrow') {
        target.setDate(target.getDate() + 1);
        target.setHours(10, 0, 0, 0); // 10:00 AM
    } else if (type === 'nextWeek') {
        target.setDate(target.getDate() + 7);
        target.setHours(10, 0, 0, 0);
    }
    
    onSetReminder(lead.id, target.toISOString());
  };

  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
    });
  }, [logs, sortOrder]);

  const reminderDate = lead.reminder ? new Date(lead.reminder) : null;
  const isOverdue = reminderDate ? reminderDate < new Date() : false;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-sm transition-opacity" onClick={onClose}>
      <div 
        className="w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">{lead.name}</h2>
                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium border ${
                            lead.status === 'Enrolled' ? 'bg-green-100 text-green-700 border-green-200' :
                            lead.status === 'Interested' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                            'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                            {lead.status}
                        </span>
                    </div>
                    <p className="text-slate-500 mt-1 flex items-center gap-1 text-sm sm:text-base">
                        <Phone size={14} /> {lead.phone}
                    </p>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={() => onEdit(lead)} className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-full transition-colors" title="Edit Lead">
                        <Pencil size={20} />
                    </button>
                    <button onClick={() => onDelete(lead.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-full transition-colors" title="Delete Lead">
                        <Trash2 size={20} />
                    </button>
                    <div className="w-px h-6 bg-slate-200 mx-1"></div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Prominent Reminder Banner */}
            {reminderDate && (
                <div className={`p-3 rounded-lg flex items-start gap-3 border ${isOverdue ? 'bg-red-50 border-red-200 text-red-800' : 'bg-blue-50 border-blue-200 text-blue-800'}`}>
                    {isOverdue ? <BellRing size={20} className="animate-pulse shrink-0" /> : <Bell size={20} className="shrink-0" />}
                    <div className="flex-1">
                        <p className="text-sm font-semibold">{isOverdue ? 'Overdue Reminder' : 'Upcoming Reminder'}</p>
                        <p className="text-xs opacity-90">
                            Scheduled for {reminderDate.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}
                        </p>
                    </div>
                    <button 
                        onClick={() => onSetReminder(lead.id, null)} 
                        className={`text-xs font-medium px-2 py-1 rounded border transition-colors ${isOverdue ? 'border-red-300 hover:bg-red-100' : 'border-blue-300 hover:bg-blue-100'}`}
                    >
                        Dismiss
                    </button>
                </div>
            )}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <TabButton active={activeTab === 'info'} onClick={() => setActiveTab('info')} icon={<FileText size={16} />} label="Details" />
          <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History size={16} />} label="History" />
          <TabButton active={activeTab === 'script'} onClick={() => setActiveTab('script')} icon={<BrainCircuit size={16} />} label="AI Assistant" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white">
          
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoItem icon={<BookOpen size={18} className="text-blue-500" />} label="Interested Course" value={lead.course} />
                <InfoItem icon={<MapPin size={18} className="text-red-500" />} label="State/Location" value={lead.state} />
                <InfoItem icon={<School size={18} className="text-pink-500" />} label="College" value={lead.college || 'N/A'} />
                <InfoItem icon={<Calendar size={18} className="text-purple-500" />} label="Created On" value={new Date(lead.createdAt).toLocaleDateString()} />
                <InfoItem icon={<Clock size={18} className="text-orange-500" />} label="Last Call" value={lead.lastCallDate ? new Date(lead.lastCallDate).toLocaleString(undefined, {dateStyle: 'short', timeStyle: 'short', hour12: true}) : 'Never'} />
                <InfoItem icon={<Mail size={18} className="text-indigo-500" />} label="Email" value={lead.email || 'N/A'} />
              </div>
              
              {/* Assignment Section for Admin */}
              {canReassign && (
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                   <div className="flex items-center gap-2 mb-2 text-blue-800 font-semibold">
                      <Shield size={16} /> Lead Assignment
                   </div>
                   <div className="flex items-center gap-2">
                      <select 
                        value={lead.assignedTo}
                        onChange={(e) => onUpdateAssignment(lead.id, e.target.value)}
                        className="flex-1 text-sm p-2 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                         {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                         ))}
                      </select>
                      <div className="w-8 h-8 rounded-full bg-white border border-blue-200 flex items-center justify-center text-blue-500">
                         <UserIcon size={16} />
                      </div>
                   </div>
                </div>
              )}
              
              {!canReassign && assignedUser && (
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="bg-slate-200 p-2 rounded-full text-slate-500">
                        <UserIcon size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-medium">Assigned Counselor</p>
                        <p className="text-sm font-semibold text-slate-800">{assignedUser.name}</p>
                    </div>
                </div>
              )}

              <div className="pt-6 border-t border-slate-100">
                <h3 className="font-semibold text-slate-800 mb-3">Update Status</h3>
                <div className="flex flex-wrap gap-2">
                  {(['New', 'Attempted', 'Connected', 'Interested', 'Enrolled', 'Cold'] as Lead['status'][]).map(status => (
                    <button
                      key={status}
                      onClick={() => onUpdateStatus(lead.id, status)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                        lead.status === status 
                        ? 'bg-blue-600 text-white border-blue-600' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

               {/* Reminder Section */}
               <div className="pt-6 border-t border-slate-100">
                 <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                    <div className="flex justify-between items-start mb-3">
                        <label className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                            <Bell size={16} /> Schedule Follow-up Reminder
                        </label>
                        {lead.reminder && (
                            <button onClick={() => onSetReminder(lead.id, null)} className="text-xs text-amber-600 hover:text-amber-800 hover:underline">Clear</button>
                        )}
                    </div>
                    
                    <input 
                        type="datetime-local" 
                        value={formatForInput(lead.reminder)}
                        onChange={handleReminderChange}
                        className="w-full p-2 text-sm border border-amber-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-700 mb-3"
                    />

                    <div className="flex gap-2">
                        <button onClick={() => setQuickReminder('1hr')} className="flex-1 py-1.5 px-2 bg-white border border-amber-200 rounded-lg text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors">
                            In 1 Hour
                        </button>
                        <button onClick={() => setQuickReminder('tomorrow')} className="flex-1 py-1.5 px-2 bg-white border border-amber-200 rounded-lg text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors">
                            Tomorrow 10am
                        </button>
                        <button onClick={() => setQuickReminder('nextWeek')} className="flex-1 py-1.5 px-2 bg-white border border-amber-200 rounded-lg text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors">
                            Next Week
                        </button>
                    </div>
                 </div>
               </div>

              <div className="pt-6 border-t border-slate-100">
                <h3 className="font-semibold text-slate-800 mb-3">Log New Call</h3>
                <form onSubmit={submitLog} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     <div>
                       <label className="block text-xs font-medium text-slate-500 mb-1">Outcome</label>
                       <select 
                        value={newLogOutcome}
                        onChange={(e) => setNewLogOutcome(e.target.value as any)}
                        className="w-full text-sm p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                       >
                         <option value="Connected">Connected</option>
                         <option value="No Answer">No Answer</option>
                         <option value="Busy">Busy</option>
                         <option value="Left Voicemail">Left Voicemail</option>
                       </select>
                     </div>
                     <div>
                       <label className="block text-xs font-medium text-slate-500 mb-1">Duration</label>
                       <input 
                        type="text" 
                        value={newLogDuration}
                        onChange={(e) => setNewLogDuration(e.target.value)}
                        className="w-full text-sm p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. 5 mins"
                       />
                     </div>
                   </div>
                   <div>
                     <label className="block text-xs font-medium text-slate-500 mb-1">Notes</label>
                     <textarea 
                      value={newLogNote}
                      onChange={(e) => setNewLogNote(e.target.value)}
                      className="w-full text-sm p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={2}
                      placeholder="Discussed course details..."
                      required
                     />
                   </div>
                   <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm flex justify-center items-center gap-2">
                     <Plus size={16} /> Save Call Log
                   </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                 <h3 className="font-semibold text-slate-800">Past Interactions</h3>
                 
                 <div className="flex gap-2">
                    <button
                        onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center gap-1 transition-colors"
                    >
                        {sortOrder === 'desc' ? <ArrowDown size={14}/> : <ArrowUp size={14}/>}
                        {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
                    </button>

                    {logs.length > 2 && (
                        <button 
                            onClick={handleGenerateSummary}
                            disabled={loadingSummary}
                            className="text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-lg hover:bg-purple-100 flex items-center gap-1 transition-colors"
                        >
                            {loadingSummary ? 'Analyzing...' : <><BrainCircuit size={14}/> AI Summary</>}
                        </button>
                    )}
                 </div>
              </div>

              {summary && (
                  <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-sm text-purple-800 animate-fade-in">
                      <div className="font-semibold mb-1 flex items-center gap-2"><BrainCircuit size={14}/> AI Analysis</div>
                      {summary}
                  </div>
              )}

              <div className="space-y-4">
                {sortedLogs.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <History size={48} className="mx-auto mb-2 opacity-50" />
                    <p>No calls logged yet.</p>
                  </div>
                ) : (
                  sortedLogs.map((log) => (
                    <div key={log.id} className="relative pl-6 border-l-2 border-slate-200 pb-4 last:pb-0">
                      <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white ${
                        log.outcome === 'Connected' ? 'bg-green-500' : 
                        log.outcome === 'No Answer' ? 'bg-red-400' : 'bg-amber-400'
                      }`} />
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-sm font-semibold text-slate-800">{log.outcome}</span>
                        <div className="text-right">
                            <div className="text-xs text-slate-500 font-medium flex items-center justify-end gap-1">
                                <Clock size={12} className="text-slate-400" />
                                {new Date(log.timestamp).toLocaleString(undefined, {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                    hour12: true
                                })}
                            </div>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">{log.notes}</p>
                      
                      {log.aiSummary && (
                        <div className="mt-2 mb-1 p-2 bg-indigo-50 rounded-lg border border-indigo-100 flex gap-2 items-start">
                           <BrainCircuit size={14} className="text-indigo-600 mt-0.5 flex-shrink-0" />
                           <div className="flex-1">
                             <p className="text-xs font-semibold text-indigo-700 mb-0.5">AI Insight</p>
                             <p className="text-xs text-indigo-800 leading-relaxed">{log.aiSummary}</p>
                           </div>
                        </div>
                      )}

                      <span className="text-xs text-slate-400 block">Duration: {log.duration}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'script' && (
            <div className="space-y-6">
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 text-center">
                <BrainCircuit size={48} className="mx-auto text-blue-500 mb-4" />
                <h3 className="text-lg font-bold text-slate-800 mb-2">AI Call Assistant</h3>
                <p className="text-slate-600 text-sm mb-6">
                  Need help with what to say? Generate a personalized script based on {lead.name}'s interest in {lead.course}.
                </p>
                <button 
                  onClick={handleGenerateScript}
                  disabled={loadingScript}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-200 disabled:opacity-70 flex items-center gap-2 mx-auto"
                >
                  {loadingScript ? 'Generating...' : <><BrainCircuit size={18}/> Generate Script</>}
                </button>
              </div>

              {script && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm animate-fade-in relative">
                  <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <FileText size={18} className="text-slate-400"/> Suggested Script
                  </h4>
                  <div className="prose prose-sm text-slate-600 whitespace-pre-line leading-relaxed">
                    {script}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                    <button 
                        onClick={() => {navigator.clipboard.writeText(script); alert('Copied!')}}
                        className="text-xs font-medium text-blue-600 hover:text-blue-800"
                    >
                        Copy to Clipboard
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors relative ${
      active ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
    }`}
  >
    {icon}
    {label}
    {active && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />}
  </button>
);

const InfoItem: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
      {icon} {label}
    </div>
    <div className="text-slate-800 font-medium truncate" title={value}>{value}</div>
  </div>
);