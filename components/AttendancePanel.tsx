import React, { useState, useEffect, useMemo } from 'react';
import { User, AttendanceRecord, AttendanceStatus, BreakType, AttendanceIssue } from '../types';
import { CalendarCheck, Clock, CheckCircle, XCircle, ChevronLeft, ChevronRight, Timer, Play, Pencil, Save, X, Coffee, Utensils, PauseCircle, AlertTriangle, Check, MessageSquare, Trash2 } from 'lucide-react';

interface AttendancePanelProps {
  currentUser: User;
  users: User[];
  attendance: AttendanceRecord[];
  issues: AttendanceIssue[];
  onCheckIn: (userId: string) => void;
  onCheckOut: (userId: string) => void;
  onStartBreak: (userId: string, type: BreakType) => void;
  onEndBreak: (userId: string) => void;
  onUpdateStatus: (recordId: string, status: AttendanceStatus) => void;
  onUpdateRecord: (record: AttendanceRecord) => void;
  onReportIssue: (issue: Omit<AttendanceIssue, 'id' | 'status' | 'createdAt'>) => void;
  onResolveIssue: (issueId: string) => void;
  onClearAll: () => void;
  onDeleteRecord: (id: string) => void;
}

export const AttendancePanel: React.FC<AttendancePanelProps> = ({ 
  currentUser, 
  users, 
  attendance, 
  issues,
  onCheckIn, 
  onCheckOut,
  onStartBreak,
  onEndBreak,
  onUpdateStatus,
  onUpdateRecord,
  onReportIssue,
  onResolveIssue,
  onClearAll,
  onDeleteRecord
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [now, setNow] = useState(new Date());
  
  // Edit Time Modal State
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');

  // Report Issue Modal State
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueForm, setIssueForm] = useState({ date: new Date().toISOString().split('T')[0], description: '' });

  // Update live clock every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isAdmin = currentUser.role === 'admin';

  // Helper: Calculate total duration of breaks
  const getBreakDurationMs = (breaks?: { startTime: string, endTime?: string }[]) => {
    if (!breaks) return 0;
    return breaks.reduce((total, b) => {
        const start = new Date(b.startTime).getTime();
        const end = b.endTime ? new Date(b.endTime).getTime() : now.getTime();
        return total + (end - start);
    }, 0);
  };

  // Helper: Calculate duration string (Net Work Time = Total Time - Breaks)
  const getDuration = (checkInStr: string, checkOutStr?: string, breaks?: { startTime: string, endTime?: string }[]) => {
    const start = new Date(checkInStr).getTime();
    const end = checkOutStr ? new Date(checkOutStr).getTime() : now.getTime();
    
    if (end < start) return '0h 0m';

    let diffMs = end - start;
    
    // Subtract break time
    const breakTimeMs = getBreakDurationMs(breaks);
    diffMs = diffMs - breakTimeMs;

    if (diffMs < 0) diffMs = 0;

    const hrs = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hrs}h ${mins}m`;
  };

  // Helper: Format ISO date string for datetime-local input
  const formatForInput = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const local = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
    return local.toISOString().slice(0, 16);
  };

  const handleEditClick = (record: AttendanceRecord) => {
      setEditingRecord(record);
      setEditCheckIn(formatForInput(record.checkIn));
      setEditCheckOut(formatForInput(record.checkOut));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingRecord) return;

      const updatedRecord: AttendanceRecord = {
          ...editingRecord,
          checkIn: editCheckIn ? new Date(editCheckIn).toISOString() : undefined,
          checkOut: editCheckOut ? new Date(editCheckOut).toISOString() : undefined,
      };

      onUpdateRecord(updatedRecord);
      setEditingRecord(null);
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onReportIssue({
          userId: currentUser.id,
          date: issueForm.date,
          description: issueForm.description
      });
      setIsIssueModalOpen(false);
      setIssueForm({ date: new Date().toISOString().split('T')[0], description: '' });
      alert('Issue reported to admin successfully.');
  };

  // Current User's Today Record (Most recent active or last checked out)
  const todayStr = new Date().toISOString().split('T')[0];
  const myTodayRecords = attendance
    .filter(a => a.userId === currentUser.id && a.date === todayStr)
    .sort((a,b) => (a.checkIn && b.checkIn) ? new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime() : 0);
  
  const activeRecord = myTodayRecords.find(r => !r.checkOut); // Currently running session
  const latestRecord = myTodayRecords[0]; // Most recent record (active or closed)
  
  // Logic to determine current state
  const isCheckedIn = !!activeRecord;
  const currentBreak = activeRecord?.breaks?.find(b => !b.endTime);

  // Logic for Admin View (List of all users for selected date)
  const dailyAttendanceList = useMemo(() => {
    return users.map(user => {
      // Find all records for this user on selected date
      const records = attendance.filter(a => a.userId === user.id && a.date === selectedDate);
      return {
        user,
        records
      };
    });
  }, [users, attendance, selectedDate]);

  // Logic for Personal History View
  const myHistory = useMemo(() => {
    return attendance
      .filter(a => a.userId === currentUser.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [attendance, currentUser.id]);

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  // Filter issues for admin
  const pendingIssues = issues.filter(i => i.status === 'Pending');

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 1. Live Check-In Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Action Card */}
          <div className="md:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden flex flex-col min-h-[350px]">
              <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
              
              <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                        <p className="text-slate-400 text-sm font-medium mb-1">Current Status</p>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            {currentBreak ? (
                                <span className="flex items-center gap-2 text-amber-400 animate-pulse">
                                    {currentBreak.type === 'Lunch' ? <Utensils size={24}/> : <Coffee size={24}/>} 
                                    On {currentBreak.type} Break
                                </span>
                            ) : isCheckedIn ? (
                                <span className="flex items-center gap-2 text-green-400"><CheckCircle size={24}/> Checked In</span>
                            ) : (
                                <span className="flex items-center gap-2 text-slate-300"><XCircle size={24}/> Checked Out</span>
                            )}
                        </h2>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-mono font-bold tracking-tight">
                            {now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit', hour12: true})}
                        </p>
                        <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mt-1">
                            {now.toLocaleDateString(undefined, {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}
                        </p>
                    </div>
                  </div>

                  {/* Status Visualization */}
                  <div className="flex-1 flex flex-col justify-center items-center mb-8">
                        {isCheckedIn && activeRecord?.checkIn ? (
                             <div className="text-center animate-fade-in">
                                <div className={`inline-flex p-4 rounded-full backdrop-blur-sm mb-3 ${currentBreak ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                                    {currentBreak ? <PauseCircle size={40} className="text-amber-400"/> : <Timer size={40} className="text-blue-400 animate-pulse" />}
                                </div>
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-2">
                                    {currentBreak ? 'Break Duration' : 'Net Work Duration'}
                                </p>
                                <p className="text-5xl font-mono font-bold text-white tracking-tight drop-shadow-2xl">
                                    {currentBreak 
                                        ? getDuration(currentBreak.startTime) // Reusing getDuration logic for simple elapsed time
                                        : getDuration(activeRecord.checkIn, undefined, activeRecord.breaks)
                                    }
                                </p>
                                {currentBreak && (
                                    <p className="text-sm text-amber-300/80 mt-2">Work paused</p>
                                )}
                            </div>
                        ) : latestRecord?.checkOut ? (
                             <div className="text-center animate-fade-in">
                                <div className="inline-flex p-4 rounded-full bg-green-500/10 border border-green-500/20 backdrop-blur-sm mb-3">
                                    <CheckCircle size={40} className="text-green-400" />
                                </div>
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-2">Last Session Duration</p>
                                <p className="text-4xl font-mono font-bold text-green-400 tracking-tight">
                                    {latestRecord.checkIn ? getDuration(latestRecord.checkIn, latestRecord.checkOut, latestRecord.breaks) : '0h 0m'}
                                </p>
                                <p className="text-sm text-slate-500 mt-2 font-mono">
                                    Checked out at {new Date(latestRecord.checkOut).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12: true})}
                                </p>
                            </div>
                        ) : (
                            <div className="text-center animate-fade-in opacity-60">
                                <div className="inline-flex p-4 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-3">
                                    <Play size={40} className="text-slate-400 ml-1" />
                                </div>
                                <p className="text-slate-400 text-sm">Ready to start your day?</p>
                            </div>
                        )}
                  </div>

                  {/* Controls */}
                  <div className="mt-auto">
                    {isCheckedIn ? (
                        <div className="grid grid-cols-2 gap-4">
                            {currentBreak ? (
                                <button 
                                    onClick={() => onEndBreak(currentUser.id)}
                                    className="col-span-2 py-4 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                                >
                                    <Play size={20} fill="currentColor" /> End Break & Resume Work
                                </button>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            onClick={() => onStartBreak(currentUser.id, 'Lunch')}
                                            className="py-3 bg-indigo-600/80 hover:bg-indigo-500 text-white rounded-xl font-semibold flex flex-col items-center justify-center gap-1 transition-all"
                                        >
                                            <Utensils size={18} /> <span className="text-xs">Lunch</span>
                                        </button>
                                        <button 
                                            onClick={() => onStartBreak(currentUser.id, 'Rest')}
                                            className="py-3 bg-teal-600/80 hover:bg-teal-500 text-white rounded-xl font-semibold flex flex-col items-center justify-center gap-1 transition-all"
                                        >
                                            <Coffee size={18} /> <span className="text-xs">Rest</span>
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => onCheckOut(currentUser.id)}
                                        className="py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                                    >
                                        <XCircle size={20} /> Check Out
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <button 
                            onClick={() => onCheckIn(currentUser.id)}
                            className="w-full py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                        >
                            <CheckCircle size={20} /> 
                            {myTodayRecords.length > 0 ? 'Check In (New Session)' : 'Check In'}
                        </button>
                    )}
                  </div>
              </div>
          </div>

          {/* Quick Stats Side Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-center gap-4">
              <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2">Monthly Summary</h3>
              <div className="space-y-4">
                <StatRow label="Days Present" value={myHistory.filter(h => h.status === 'Present').length} color="text-green-600" />
                <StatRow label="Half Days" value={myHistory.filter(h => h.status === 'Half Day').length} color="text-amber-600" />
                <StatRow label="Leaves" value={myHistory.filter(h => h.status === 'Leave').length} color="text-red-600" />
              </div>
              <div className="mt-auto pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-400">Total Net Work Hours (This Month)</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">
                      {/* Estimate calculation including breaks deduction */}
                      {myHistory.reduce((acc, curr) => {
                          if (curr.checkIn && curr.checkOut) {
                              const total = new Date(curr.checkOut).getTime() - new Date(curr.checkIn).getTime();
                              const breakTime = getBreakDurationMs(curr.breaks);
                              return acc + Math.max(0, total - breakTime);
                          }
                          return acc;
                      }, 0) / (1000 * 60 * 60) | 0}h
                  </p>
              </div>
          </div>
      </div>

      {/* Admin: Reported Issues Section */}
      {isAdmin && pendingIssues.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 animate-fade-in">
              <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-3">
                  <AlertTriangle size={18} /> Reported Attendance Issues
              </h3>
              <div className="space-y-2">
                  {pendingIssues.map(issue => {
                      const issueUser = users.find(u => u.id === issue.userId);
                      return (
                          <div key={issue.id} className="bg-white p-3 rounded-lg border border-amber-100 shadow-sm flex flex-col md:flex-row justify-between gap-3">
                              <div>
                                  <div className="flex items-center gap-2">
                                      <span className="font-semibold text-slate-800">{issueUser?.name || 'Unknown User'}</span>
                                      <span className="text-xs text-slate-500">reported an issue for</span>
                                      <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">{new Date(issue.date).toLocaleDateString()}</span>
                                  </div>
                                  <p className="text-sm text-slate-600 mt-1 italic">"{issue.description}"</p>
                              </div>
                              <button 
                                onClick={() => onResolveIssue(issue.id)}
                                className="self-end md:self-center px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 flex items-center gap-1 transition-colors"
                              >
                                <Check size={14} /> Mark Resolved
                              </button>
                          </div>
                      );
                  })}
              </div>
          </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        
        {/* Attendance History / Team View */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <CalendarCheck size={18} className="text-slate-500"/> 
                    {isAdmin ? 'Daily Team Attendance' : 'My Attendance History'}
                </h3>
                {isAdmin ? (
                    <div className="flex items-center gap-3">
                         <button 
                            onClick={onClearAll}
                            className="text-xs text-red-600 hover:text-red-700 font-medium px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-all flex items-center gap-1"
                        >
                            <Trash2 size={14} /> Clear All
                        </button>
                        <div className="flex items-center bg-white rounded-lg border border-slate-200 p-1">
                            <button onClick={() => changeDate(-1)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><ChevronLeft size={16}/></button>
                            <input 
                                type="date" 
                                value={selectedDate} 
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="text-xs font-medium text-slate-700 px-2 outline-none border-none bg-transparent"
                            />
                            <button onClick={() => changeDate(1)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><ChevronRight size={16}/></button>
                        </div>
                    </div>
                ) : (
                    <button 
                        onClick={() => setIsIssueModalOpen(true)}
                        className="text-xs bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg border border-amber-100 hover:bg-amber-100 font-medium flex items-center gap-1 transition-colors"
                    >
                        <AlertTriangle size={14} /> Report Issue
                    </button>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                            {isAdmin ? <th className="px-6 py-4">Employee</th> : <th className="px-6 py-4">Date</th>}
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Sessions</th>
                            <th className="px-6 py-4">Breaks</th>
                            <th className="px-6 py-4">Net Duration</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {isAdmin ? (
                            dailyAttendanceList.map(({user, records}) => {
                                // If no records for the day
                                if (records.length === 0) {
                                     return (
                                        <tr key={user.id + 'no-record'} className="hover:bg-slate-50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                                                        <img src={user.avatar} alt="" className="w-full h-full object-cover"/>
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-slate-800">{user.name}</div>
                                                        <div className="text-xs text-slate-400 capitalize">{user.role}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><StatusBadge status="Absent" /></td>
                                            <td className="px-6 py-4 text-slate-400">-</td>
                                            <td className="px-6 py-4 text-slate-400">-</td>
                                            <td className="px-6 py-4 text-slate-400">-</td>
                                            <td className="px-6 py-4"></td>
                                        </tr>
                                     )
                                }

                                // If user has records
                                return records.map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                                                    <img src={user.avatar} alt="" className="w-full h-full object-cover"/>
                                                </div>
                                                <div>
                                                    <div className="font-medium text-slate-800">{user.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={record.status} />
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs text-slate-600">
                                            <div>In: {record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12: true}) : '--:--'}</div>
                                            <div className="text-slate-400">Out: {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12: true}) : 'Active'}</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs">
                                            {record.breaks && record.breaks.length > 0 ? (
                                                <div className="space-y-1">
                                                    {record.breaks.map(b => (
                                                        <div key={b.id} className="flex items-center gap-1 text-slate-500">
                                                            {b.type === 'Lunch' ? <Utensils size={10}/> : <Coffee size={10}/>}
                                                            <span>{getDuration(b.startTime, b.endTime)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : <span className="text-slate-400">None</span>}
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs text-slate-600 font-medium">
                                            {record.checkIn ? getDuration(record.checkIn, record.checkOut, record.breaks) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleEditClick(record)}
                                                    className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                                                    title="Edit Time"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => onDeleteRecord(record.id)}
                                                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                                                    title="Delete Record"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                                <select 
                                                    value={record.status}
                                                    onChange={(e) => onUpdateStatus(record.id, e.target.value as AttendanceStatus)}
                                                    className="text-xs border border-slate-200 rounded p-1 focus:ring-2 focus:ring-blue-500 outline-none bg-white ml-2"
                                                >
                                                    <option value="Present">Present</option>
                                                    <option value="Absent">Absent</option>
                                                    <option value="Half Day">Half Day</option>
                                                    <option value="Leave">Leave</option>
                                                </select>
                                            </div>
                                        </td>
                                    </tr>
                                ));
                            })
                        ) : (
                            myHistory.slice(0, 10).map(record => (
                                <tr key={record.id} className="hover:bg-slate-50">
                                     <td className="px-6 py-4 font-medium text-slate-700">{new Date(record.date).toLocaleDateString()}</td>
                                     <td className="px-6 py-4"><StatusBadge status={record.status} /></td>
                                     <td className="px-6 py-4 font-mono text-xs text-slate-600">
                                        <div>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12: true}) : '--'} - {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12: true}) : 'Active'}</div>
                                     </td>
                                     <td className="px-6 py-4 text-xs">
                                         {record.breaks?.length ? (
                                            <span className="text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                                                {record.breaks.length} Break(s)
                                            </span>
                                         ) : <span className="text-slate-400">-</span>}
                                     </td>
                                     <td className="px-6 py-4 font-mono text-xs text-slate-600 font-medium">
                                        {record.checkIn ? getDuration(record.checkIn, record.checkOut, record.breaks) : '-'}
                                     </td>
                                     <td className="px-6 py-4 text-right">
                                        {/* Edit Button Restricted to Admin Only */}
                                        {isAdmin && (
                                            <button 
                                                onClick={() => handleEditClick(record)}
                                                className="text-slate-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors"
                                                title="Edit Time"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                        )}
                                     </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>

      {/* Edit Modal (Admin Only) */}
      {editingRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-scale-in">
                  <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 className="font-bold text-slate-800">Edit Attendance Time</h3>
                      <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-slate-600 p-1">
                          <X size={20} />
                      </button>
                  </div>
                  <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
                      <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1">Date</label>
                          <div className="text-sm font-medium text-slate-800">{new Date(editingRecord.date).toLocaleDateString()}</div>
                      </div>
                      
                      <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Check In Time</label>
                          <input 
                              type="datetime-local" 
                              value={editCheckIn}
                              onChange={(e) => setEditCheckIn(e.target.value)}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                      </div>

                      <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Check Out Time</label>
                          <input 
                              type="datetime-local" 
                              value={editCheckOut}
                              onChange={(e) => setEditCheckOut(e.target.value)}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                      </div>

                      <div className="pt-2">
                          <button 
                              type="submit"
                              className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex justify-center items-center gap-2"
                          >
                              <Save size={18} /> Save Changes
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Report Issue Modal (Employee) */}
      {isIssueModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
             <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-scale-in">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800">Report Attendance Issue</h3>
                    <button onClick={() => setIsIssueModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleIssueSubmit} className="p-6 space-y-4">
                    <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-xs text-amber-800">
                        Please describe the issue (e.g., forgot to check out, wrong time recorded) so the admin can fix it.
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Date of Incident</label>
                        <input 
                            type="date"
                            required
                            value={issueForm.date}
                            onChange={e => setIssueForm({...issueForm, date: e.target.value})}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Description</label>
                        <textarea 
                            required
                            rows={3}
                            value={issueForm.description}
                            onChange={e => setIssueForm({...issueForm, description: e.target.value})}
                            placeholder="I forgot to check out at 6 PM..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none resize-none"
                        />
                    </div>
                    <button 
                        type="submit"
                        className="w-full py-2.5 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-all flex justify-center items-center gap-2 shadow-lg shadow-amber-100"
                    >
                        <MessageSquare size={16} /> Submit to Admin
                    </button>
                </form>
             </div>
          </div>
      )}

    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const styles: Record<string, string> = {
        'Present': 'bg-green-100 text-green-700 border-green-200',
        'Absent': 'bg-red-100 text-red-700 border-red-200',
        'Half Day': 'bg-amber-100 text-amber-700 border-amber-200',
        'Leave': 'bg-purple-100 text-purple-700 border-purple-200',
    };

    return (
        <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${styles[status] || styles['Absent']}`}>
            {status}
        </span>
    );
};

const StatRow: React.FC<{ label: string, value: number, color: string }> = ({ label, value, color }) => (
    <div className="flex justify-between items-center">
        <span className="text-slate-500 text-sm">{label}</span>
        <span className={`font-bold ${color}`}>{value}</span>
    </div>
);