import React, { useState, useMemo } from 'react';
import { Dashboard } from './components/Dashboard';
import { LeadList } from './components/LeadList';
import { LeadDetail } from './components/LeadDetail';
import { LeadForm } from './components/LeadForm';
import { LoginScreen } from './components/LoginScreen';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { AttendancePanel } from './components/AttendancePanel';
import { SalaryPanel } from './components/SalaryPanel';
import { EmployeePanel } from './components/EmployeePanel';
import { LeavePanel } from './components/LeavePanel';
import { FinancePanel } from './components/FinancePanel';
import { ConfirmationModal } from './components/ConfirmationModal';
import { Lead, CallLog, User, UserRole, AttendanceRecord, AttendanceIssue, SalaryRecord, AttendanceStatus, BreakType, LeaveRequest, LeaveStatus, FinanceRecord } from './types';
import { LayoutDashboard, Users, Plus, GraduationCap, LogOut, Shield, Settings, CalendarCheck, Banknote, Briefcase, Calendar, Wallet } from 'lucide-react';

// --- MOCK DATA ---

const INITIAL_USERS: User[] = [
  {
    id: 'admin_01',
    name: 'Sarah Director',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    baseSalary: 85000,
    username: 'admin',
    password: 'admin123'
  },
  {
    id: 'counselor_01',
    name: 'Rahul Agent',
    role: 'counselor',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    baseSalary: 45000,
    username: 'rahul',
    password: 'rahul123'
  },
  {
    id: 'counselor_02',
    name: 'Priya Sharma',
    role: 'counselor',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    baseSalary: 42000,
    username: 'priya',
    password: 'priya123'
  }
];

const MOCK_LEADS: Lead[] = [
  // Assigned to Current Counselor (Rahul)
  { id: '1', name: 'Aarav Patel', phone: '+91 98765 12345', email: 'aarav@test.com', college: 'Mumbai University', course: 'MBA', state: 'Maharashtra', status: 'Interested', createdAt: '2023-10-01', lastCallDate: '2023-10-15T10:00:00Z', lastCallOutcome: 'Connected', assignedTo: 'counselor_01', reminder: '2023-10-25T14:00:00Z' },
  { id: '2', name: 'Zara Khan', phone: '+91 98765 67890', email: 'zara@test.com', college: 'Delhi Public School', course: 'Data Science', state: 'Delhi', status: 'New', createdAt: '2023-10-05', assignedTo: 'counselor_01' },
  { id: '3', name: 'Rohan Gupta', phone: '+91 98765 54321', email: 'rohan@test.com', college: 'Christ University', course: 'B.Tech', state: 'Karnataka', status: 'Enrolled', createdAt: '2023-09-20', lastCallDate: '2023-10-02T14:30:00Z', lastCallOutcome: 'Connected', assignedTo: 'counselor_01' },
  { id: '4', name: 'Ishaan Verma', phone: '+91 91234 56789', email: 'ishaan@test.com', college: 'City College', course: 'MBBS', state: 'Uttar Pradesh', status: 'Attempted', createdAt: '2023-10-08', lastCallDate: '2023-10-10T09:15:00Z', lastCallOutcome: 'No Answer', assignedTo: 'counselor_01', reminder: '2023-10-26T10:00:00Z' },
  
  // Assigned to Other Counselors (Visible to Admin only)
  { id: '5', name: 'Meera Reddy', phone: '+91 99887 76655', email: 'meera@test.com', college: 'Osmania University', course: 'MBA', state: 'Telangana', status: 'Connected', createdAt: '2023-10-12', lastCallDate: '2023-10-12T16:00:00Z', lastCallOutcome: 'Connected', assignedTo: 'counselor_02' },
  { id: '6', name: 'Vikram Singh', phone: '+91 88776 65544', email: 'vikram@test.com', course: 'M.Tech', state: 'Punjab', status: 'New', createdAt: '2023-10-18', assignedTo: 'counselor_02' },
  { id: '7', name: 'Priya Sharma', phone: '+91 77665 54433', email: 'priya@test.com', college: 'Jaipur National Univ', course: 'MBBS', state: 'Rajasthan', status: 'Cold', createdAt: '2023-09-15', lastCallDate: '2023-09-16T11:00:00Z', lastCallOutcome: 'No Answer', assignedTo: 'counselor_02' },
];

const MOCK_LOGS: CallLog[] = [
  { id: '101', leadId: '1', timestamp: '2023-10-15T10:00:00Z', duration: '12 mins', outcome: 'Connected', notes: 'Discussed fee structure and scholarship options. Highly interested.' },
  { id: '102', leadId: '3', timestamp: '2023-10-02T14:30:00Z', duration: '20 mins', outcome: 'Connected', notes: 'Finalized enrollment documents.' },
  { id: '103', leadId: '4', timestamp: '2023-10-10T09:15:00Z', duration: '0 mins', outcome: 'No Answer', notes: 'Called twice, no pickup.' },
  { id: '104', leadId: '5', timestamp: '2023-10-12T16:00:00Z', duration: '5 mins', outcome: 'Connected', notes: 'Brief introduction. Asked to call back on weekend.' },
];

const MOCK_ATTENDANCE: AttendanceRecord[] = [
  // Today's records (partial)
  { id: 'a1', userId: 'admin_01', date: new Date().toISOString().split('T')[0], status: 'Present', checkIn: new Date().toISOString() },
  { id: 'a2', userId: 'counselor_01', date: new Date().toISOString().split('T')[0], status: 'Present', checkIn: new Date(Date.now() - 3600000).toISOString() }, // 1 hr ago
  
  // Past records
  { id: 'a3', userId: 'counselor_01', date: '2023-10-25', status: 'Present', checkIn: '2023-10-25T09:00:00Z', checkOut: '2023-10-25T18:00:00Z' },
  { id: 'a4', userId: 'counselor_01', date: '2023-10-24', status: 'Half Day', checkIn: '2023-10-24T09:30:00Z', checkOut: '2023-10-24T13:30:00Z' },
  { id: 'a5', userId: 'counselor_01', date: '2023-10-23', status: 'Absent' },
];

const MOCK_ISSUES: AttendanceIssue[] = [
    { id: 'i1', userId: 'counselor_01', date: '2023-10-24', description: 'Forgot to check out, please fix time to 6:00 PM', status: 'Pending', createdAt: '2023-10-25T09:00:00Z' }
];

const MOCK_LEAVES: LeaveRequest[] = [
  { id: 'l1', userId: 'counselor_01', startDate: '2023-11-01', endDate: '2023-11-02', type: 'Sick', reason: 'High fever', status: 'Approved', createdAt: '2023-10-30T09:00:00Z' },
  { id: 'l2', userId: 'counselor_02', startDate: '2023-11-15', endDate: '2023-11-20', type: 'Casual', reason: 'Family wedding', status: 'Pending', createdAt: '2023-11-01T10:00:00Z' }
];

const MOCK_SALARIES: SalaryRecord[] = [
  { id: 's1', userId: 'counselor_01', month: '2023-09', baseAmount: 45000, bonus: 2000, deductions: 500, total: 46500, status: 'Paid', paymentDate: '2023-10-01T10:00:00Z' },
  { id: 's2', userId: 'counselor_02', month: '2023-09', baseAmount: 42000, bonus: 0, deductions: 0, total: 42000, status: 'Paid', paymentDate: '2023-10-01T11:00:00Z' },
];

const MOCK_FINANCE: FinanceRecord[] = [
  { id: 'f1', description: 'Initial Capital', amount: 500000, type: 'Income', category: 'Capital', date: '2023-01-01T10:00:00Z' },
  { id: 'f2', description: 'Student Fees - Batch A', amount: 150000, type: 'Income', category: 'Student Fees', date: '2023-09-15T14:00:00Z' },
  { id: 'f3', description: 'Office Rent - Sept', amount: 25000, type: 'Expense', category: 'Rent', date: '2023-09-01T09:00:00Z' },
  { id: 'f4', description: 'Salary Payment - Rahul', amount: 46500, type: 'Expense', category: 'Payroll', date: '2023-10-01T10:00:00Z', referenceId: 's1' },
  { id: 'f5', description: 'Salary Payment - Priya', amount: 42000, type: 'Expense', category: 'Payroll', date: '2023-10-01T11:00:00Z', referenceId: 's2' },
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [activeView, setActiveView] = useState<'dashboard' | 'leads' | 'attendance' | 'salary' | 'leaves' | 'employees' | 'finance'>('dashboard');
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [logs, setLogs] = useState<CallLog[]>(MOCK_LOGS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
  const [attendanceIssues, setAttendanceIssues] = useState<AttendanceIssue[]>(MOCK_ISSUES);
  const [salaries, setSalaries] = useState<SalaryRecord[]>(MOCK_SALARIES);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(MOCK_LEAVES);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>(MOCK_FINANCE);

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Password/Profile Management
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDestructive?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDestructive: false
  });

  const closeConfirm = () => setConfirmModal(prev => ({ ...prev, isOpen: false }));

  const requestConfirm = (title: string, message: string, onConfirm: () => void, isDestructive = true) => {
      setConfirmModal({
          isOpen: true,
          title,
          message,
          onConfirm: () => {
              onConfirm();
              closeConfirm();
          },
          isDestructive
      });
  };

  const handleLogin = (username: string, pass: string, role: UserRole) => {
    // Authenticate against user list
    const user = users.find(u => u.username === username && u.password === pass && u.role === role);
    
    if (user) {
        setCurrentUser(user);
        setActiveView('dashboard');
        return true;
    }
    return false;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveView('dashboard');
  };

  const handleUpdateUser = (updatedUser: User) => {
      setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
      // If updating currently logged in user, update the state
      if (currentUser && currentUser.id === updatedUser.id) {
          setCurrentUser(updatedUser);
      }
  };

  const handleProfileUpdate = (oldPass: string, newPass: string, newUsername?: string, newAvatar?: string) => {
    if (!currentUser) return;
    
    if (currentUser.password !== oldPass) {
        setPasswordError('Incorrect current password');
        return;
    }
    
    const updatedUser: User = { 
        ...currentUser, 
        password: newPass || currentUser.password, // Keep old if new is blank
        username: newUsername || currentUser.username,
        avatar: newAvatar || currentUser.avatar
    };
    
    handleUpdateUser(updatedUser);
    
    setIsPasswordModalOpen(false);
    setPasswordError('');
    alert('Profile updated successfully!');
  };

  // User Management Handlers
  const handleAddUser = (userData: Omit<User, 'id'>) => {
      const newUser: User = {
          ...userData,
          id: `user_${Math.random().toString(36).substr(2, 6)}`,
          // Avatar is now provided in userData, but fallback if missing
          avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random&color=fff`
      };
      setUsers([...users, newUser]);
  };

  const handleRemoveUser = (userId: string) => {
      setUsers(users.filter(u => u.id !== userId));
  };

  // Filter leads based on role
  const displayedLeads = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return leads;
    return leads.filter(lead => lead.assignedTo === currentUser.id);
  }, [leads, currentUser]);

  const handleSaveLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'status'> & { assignedTo?: string }) => {
    if (!currentUser) return;
    
    if (editingLead) {
        // Update existing lead
        setLeads(leads.map(l => l.id === editingLead.id ? { ...l, ...leadData } : l));
        // Update selected lead view if it's open
        if (selectedLead && selectedLead.id === editingLead.id) {
            setSelectedLead({ ...selectedLead, ...leadData });
        }
        setEditingLead(null);
    } else {
        // Create new lead
        const newLead: Lead = {
            ...leadData,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString(),
            status: 'New',
            assignedTo: leadData.assignedTo || currentUser.id 
        };
        setLeads([newLead, ...leads]);
        setActiveView('leads');
    }
    setIsAddModalOpen(false);
  };

  const handleImportLeads = (newLeads: Lead[]) => {
      setLeads(prev => [...newLeads, ...prev]);
  };

  const handleDeleteLead = (leadId: string) => {
      requestConfirm(
          'Delete Lead?',
          'Are you sure you want to delete this lead? This action cannot be undone.',
          () => {
              setLeads(prev => prev.filter(l => l.id !== leadId));
              if (selectedLead && selectedLead.id === leadId) {
                  setSelectedLead(null);
              }
          }
      );
  };

  const handleBulkDeleteLeads = (ids: string[]) => {
      requestConfirm(
          'Delete Leads?',
          `Are you sure you want to delete ${ids.length} selected leads? This action cannot be undone.`,
          () => {
              setLeads(prev => prev.filter(l => !ids.includes(l.id)));
              if (selectedLead && ids.includes(selectedLead.id)) {
                  setSelectedLead(null);
              }
          }
      );
  };

  const handleEditLead = (lead: Lead) => {
      setEditingLead(lead);
      setIsAddModalOpen(true);
  };

  const handleAddLog = (logData: Omit<CallLog, 'id'>) => {
    const newLog: CallLog = {
      ...logData,
      id: Math.random().toString(36).substr(2, 9),
    };
    setLogs([newLog, ...logs]);
    
    setLeads(leads.map(l => l.id === logData.leadId ? { 
        ...l, 
        lastCallDate: logData.timestamp, 
        status: 'Attempted',
        lastCallOutcome: logData.outcome 
    } : l));
  };

  const handleUpdateStatus = (leadId: string, status: Lead['status']) => {
    setLeads(leads.map(l => l.id === leadId ? { ...l, status } : l));
    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead({ ...selectedLead, status });
    }
  };

  const handleUpdateAssignment = (leadId: string, counselorId: string) => {
    setLeads(leads.map(l => l.id === leadId ? { ...l, assignedTo: counselorId } : l));
    if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead({ ...selectedLead, assignedTo: counselorId });
    }
  };

  const handleSetReminder = (leadId: string, date: string | null) => {
    setLeads(leads.map(l => l.id === leadId ? { ...l, reminder: date || undefined } : l));
    if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead({ ...selectedLead, reminder: date || undefined });
    }
  };

  // --- ATTENDANCE HANDLERS ---
  const handleCheckIn = (userId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const newRecord: AttendanceRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      date: today,
      status: 'Present',
      checkIn: new Date().toISOString(),
      breaks: []
    };
    setAttendance([...attendance, newRecord]);
  };

  const handleCheckOut = (userId: string) => {
    const today = new Date().toISOString().split('T')[0];
    // Update the currently active record for today
    const userRecords = attendance.filter(a => a.userId === userId && a.date === today && !a.checkOut);
    // Sort to find the latest if multiple (should be one active)
    const activeRecord = userRecords[userRecords.length - 1];

    if (activeRecord) {
        setAttendance(attendance.map(a => 
            a.id === activeRecord.id
                ? { ...a, checkOut: new Date().toISOString() } 
                : a
        ));
    }
  };

  const handleStartBreak = (userId: string, type: BreakType) => {
      const today = new Date().toISOString().split('T')[0];
      const userRecords = attendance.filter(a => a.userId === userId && a.date === today && !a.checkOut);
      const activeRecord = userRecords[userRecords.length - 1];

      if (activeRecord) {
          const newBreak = {
              id: Math.random().toString(36).substr(2, 9),
              type,
              startTime: new Date().toISOString()
          };
          
          setAttendance(attendance.map(a => 
              a.id === activeRecord.id
                  ? { ...a, breaks: [...(a.breaks || []), newBreak] } 
                  : a
          ));
      }
  };

  const handleEndBreak = (userId: string) => {
      const today = new Date().toISOString().split('T')[0];
      const userRecords = attendance.filter(a => a.userId === userId && a.date === today && !a.checkOut);
      const activeRecord = userRecords[userRecords.length - 1];

      if (activeRecord && activeRecord.breaks) {
          const ongoingBreakIndex = activeRecord.breaks.findIndex(b => !b.endTime);
          if (ongoingBreakIndex !== -1) {
              const updatedBreaks = [...activeRecord.breaks];
              updatedBreaks[ongoingBreakIndex] = {
                  ...updatedBreaks[ongoingBreakIndex],
                  endTime: new Date().toISOString()
              };

              setAttendance(attendance.map(a => 
                  a.id === activeRecord.id
                      ? { ...a, breaks: updatedBreaks } 
                      : a
              ));
          }
      }
  };

  const handleUpdateAttendanceStatus = (recordId: string, status: AttendanceStatus) => {
    setAttendance(attendance.map(a => a.id === recordId ? { ...a, status } : a));
  };

  const handleUpdateAttendanceRecord = (record: AttendanceRecord) => {
      setAttendance(attendance.map(a => a.id === record.id ? record : a));
  };

  const handleReportIssue = (issue: Omit<AttendanceIssue, 'id' | 'status' | 'createdAt'>) => {
      const newIssue: AttendanceIssue = {
          ...issue,
          id: Math.random().toString(36).substr(2, 9),
          status: 'Pending',
          createdAt: new Date().toISOString()
      };
      setAttendanceIssues([...attendanceIssues, newIssue]);
  };

  const handleResolveIssue = (issueId: string) => {
      setAttendanceIssues(attendanceIssues.map(i => i.id === issueId ? { ...i, status: 'Resolved' } : i));
  };

  const handleClearAllAttendance = () => {
      requestConfirm(
          'Clear All Attendance?',
          'Are you sure you want to clear ALL attendance records? This action cannot be undone.',
          () => {
              setAttendance([]);
          }
      );
  };

  const handleDeleteAttendanceRecord = (id: string) => {
      requestConfirm(
          'Delete Record?',
          'Are you sure you want to delete this attendance record?',
          () => {
              setAttendance(attendance.filter(a => a.id !== id));
          }
      );
  };

  // --- LEAVE HANDLERS ---
  const handleRequestLeave = (req: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>) => {
      const newRequest: LeaveRequest = {
          ...req,
          id: Math.random().toString(36).substr(2, 9),
          status: 'Pending',
          createdAt: new Date().toISOString()
      };
      setLeaves([newRequest, ...leaves]);
  };

  const handleUpdateLeaveStatus = (id: string, status: LeaveStatus) => {
      setLeaves(leaves.map(l => l.id === id ? { ...l, status } : l));
  };

  const handleDeleteLeaveRequest = (id: string) => {
      requestConfirm(
          'Cancel Request?',
          'Are you sure you want to cancel this leave request?',
          () => {
              setLeaves(leaves.filter(l => l.id !== id));
          }
      );
  };

  // --- FINANCE HANDLERS ---
  const handleAddTransaction = (transaction: Omit<FinanceRecord, 'id'>) => {
      const newRecord: FinanceRecord = {
          ...transaction,
          id: Math.random().toString(36).substr(2, 9)
      };
      setFinanceRecords([newRecord, ...financeRecords]);
  };

  const handleUpdateTransaction = (record: FinanceRecord) => {
      setFinanceRecords(prev => prev.map(r => r.id === record.id ? record : r));
  };

  const handleDeleteTransaction = (id: string) => {
      requestConfirm(
          'Delete Transaction?',
          'Are you sure you want to delete this transaction? This will affect the current balance.',
          () => {
              setFinanceRecords(prev => prev.filter(r => r.id !== id));
          }
      );
  };

  // --- SALARY HANDLERS ---
  const handleUpdateSalary = (updatedRecord: SalaryRecord) => {
    setSalaries(salaries.map(s => s.id === updatedRecord.id ? updatedRecord : s));
  };

  const handleGenerateSlip = (userId: string, month: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const newSlip: SalaryRecord = {
        id: Math.random().toString(36).substr(2, 9),
        userId,
        month,
        baseAmount: user.baseSalary,
        bonus: 0,
        deductions: 0,
        total: user.baseSalary,
        status: 'Pending'
    };
    setSalaries([...salaries, newSlip]);
  };

  const handleMarkPaid = (recordId: string) => {
    const record = salaries.find(s => s.id === recordId);
    if (!record) return;

    const paymentDate = new Date().toISOString();

    // 1. Update Salary Record
    setSalaries(salaries.map(s => s.id === recordId ? { ...s, status: 'Paid', paymentDate } : s));
    
    // 2. Add Expense to Finance
    const user = users.find(u => u.id === record.userId);
    handleAddTransaction({
        description: `Salary Payment - ${user?.name || 'Unknown'}`,
        amount: record.total,
        type: 'Expense',
        category: 'Payroll',
        date: paymentDate,
        referenceId: recordId
    });
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900 animate-fade-in">
      
      {/* Sidebar */}
      <aside className={`w-full md:w-64 ${currentUser.role === 'admin' ? 'bg-slate-900' : 'bg-slate-800'} text-slate-300 flex-shrink-0 transition-colors duration-300`}>
        <div className="p-6 flex items-center gap-3 text-white">
           <div className={`${currentUser.role === 'admin' ? 'bg-blue-600' : 'bg-green-600'} p-2 rounded-lg shadow-lg`}>
             <GraduationCap size={24} />
           </div>
           <div>
             <h1 className="text-xl font-bold tracking-tight">EduCRM</h1>
             <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
               {currentUser.role === 'admin' ? 'Admin Console' : 'Counselor Portal'}
             </p>
           </div>
        </div>
        
        <nav className="px-4 py-6 space-y-2">
          <SidebarItem 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            role={currentUser.role}
          />
          <SidebarItem 
            active={activeView === 'leads'} 
            onClick={() => setActiveView('leads')} 
            icon={<Users size={20} />} 
            label={currentUser.role === 'admin' ? 'All Leads Database' : 'My Student Leads'}
            role={currentUser.role}
          />
          <SidebarItem 
            active={activeView === 'attendance'} 
            onClick={() => setActiveView('attendance')} 
            icon={<CalendarCheck size={20} />} 
            label="Attendance" 
            role={currentUser.role}
          />
           <SidebarItem 
            active={activeView === 'leaves'} 
            onClick={() => setActiveView('leaves')} 
            icon={<Calendar size={20} />} 
            label="Leaves" 
            role={currentUser.role}
          />
          <SidebarItem 
            active={activeView === 'salary'} 
            onClick={() => setActiveView('salary')} 
            icon={<Banknote size={20} />} 
            label="Payroll & Salary" 
            role={currentUser.role}
          />
          {currentUser.role === 'admin' && (
              <>
                <SidebarItem 
                  active={activeView === 'finance'} 
                  onClick={() => setActiveView('finance')} 
                  icon={<Wallet size={20} />} 
                  label="Finance & Income" 
                  role={currentUser.role}
                />
                <SidebarItem 
                    active={activeView === 'employees'} 
                    onClick={() => setActiveView('employees')} 
                    icon={<Briefcase size={20} />} 
                    label="Team Management" 
                    role={currentUser.role}
                />
              </>
          )}
        </nav>

        <div className="mt-auto p-6 border-t border-slate-700/50 space-y-4">
           {currentUser.role === 'admin' && (
             <div className="flex items-center gap-2 text-xs text-slate-500 justify-center pb-2">
                <Shield size={12} /> Administrator Access
             </div>
           )}

           <button 
             onClick={() => { setEditingLead(null); setIsAddModalOpen(true); }}
             className={`w-full py-3 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 text-white ${
               currentUser.role === 'admin' 
               ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/20' 
               : 'bg-green-600 hover:bg-green-500 shadow-green-900/20'
             }`}
           >
             <Plus size={20} /> Add New Lead
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto flex flex-col">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-8 py-4 flex justify-between items-center shadow-sm">
           <h2 className="text-xl font-semibold text-slate-800">
             {activeView === 'dashboard' ? (currentUser.role === 'admin' ? 'Global Overview' : 'My Performance') : 
              activeView === 'leads' ? (currentUser.role === 'admin' ? 'All Students' : 'My Students') :
              activeView === 'attendance' ? 'Attendance Management' : 
              activeView === 'leaves' ? 'Leave Requests' : 
              activeView === 'finance' ? 'Finance & Treasury' :
              activeView === 'employees' ? 'Team & Staff' : 'Payroll & Salary'}
           </h2>
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="font-medium text-slate-700">{currentUser.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
                </div>
                <div className="w-10 h-10 bg-slate-200 rounded-full overflow-hidden border-2 border-white shadow-sm">
                  <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
              
              <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                <button 
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="text-slate-400 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50"
                  title="Profile Settings"
                >
                  <Settings size={20} />
                </button>
                <button 
                  onClick={handleLogout} 
                  className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
           </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
          {activeView === 'dashboard' && <Dashboard leads={displayedLeads} onLeadClick={setSelectedLead} />}
          
          {activeView === 'leads' && (
            <LeadList 
                leads={displayedLeads} 
                onSelectLead={setSelectedLead} 
                onDeleteLead={handleDeleteLead}
                onEditLead={handleEditLead}
                onImportLeads={currentUser.role === 'admin' ? handleImportLeads : undefined}
                onBulkDelete={handleBulkDeleteLeads}
                users={users}
                showAssignment={currentUser.role === 'admin'}
            />
          )}

          {activeView === 'attendance' && (
            <AttendancePanel 
                currentUser={currentUser}
                users={users}
                attendance={attendance}
                issues={attendanceIssues}
                onCheckIn={handleCheckIn}
                onCheckOut={handleCheckOut}
                onStartBreak={handleStartBreak}
                onEndBreak={handleEndBreak}
                onUpdateStatus={handleUpdateAttendanceStatus}
                onUpdateRecord={handleUpdateAttendanceRecord}
                onReportIssue={handleReportIssue}
                onResolveIssue={handleResolveIssue}
                onClearAll={handleClearAllAttendance}
                onDeleteRecord={handleDeleteAttendanceRecord}
            />
          )}

           {activeView === 'leaves' && (
            <LeavePanel 
                currentUser={currentUser}
                users={users}
                requests={leaves}
                onRequestLeave={handleRequestLeave}
                onUpdateStatus={handleUpdateLeaveStatus}
                onDeleteRequest={handleDeleteLeaveRequest}
            />
          )}

          {activeView === 'salary' && (
            <SalaryPanel 
                currentUser={currentUser}
                users={users}
                salaries={salaries}
                onUpdateSalary={handleUpdateSalary}
                onGenerateSlip={handleGenerateSlip}
                onMarkPaid={handleMarkPaid}
            />
          )}

          {activeView === 'finance' && (
            <FinancePanel 
                records={financeRecords}
                onAddTransaction={handleAddTransaction}
                onUpdateTransaction={handleUpdateTransaction}
                onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeView === 'employees' && (
            <EmployeePanel 
                users={users} 
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                onRemoveUser={handleRemoveUser}
                currentUser={currentUser}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      {selectedLead && (
        <LeadDetail 
          lead={selectedLead} 
          logs={logs.filter(log => log.leadId === selectedLead.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())}
          users={users}
          canReassign={currentUser.role === 'admin'}
          onClose={() => setSelectedLead(null)}
          onAddLog={handleAddLog}
          onUpdateStatus={handleUpdateStatus}
          onUpdateAssignment={handleUpdateAssignment}
          onSetReminder={handleSetReminder}
          onDelete={handleDeleteLead}
          onEdit={handleEditLead}
        />
      )}

      {isAddModalOpen && (
        <LeadForm 
            onClose={() => { setIsAddModalOpen(false); setEditingLead(null); }} 
            onSubmit={handleSaveLead} 
            users={users}
            currentUser={currentUser}
            initialData={editingLead}
        />
      )}

      {isPasswordModalOpen && (
        <ChangePasswordModal 
            onClose={() => { setIsPasswordModalOpen(false); setPasswordError(''); }}
            onSubmit={handleProfileUpdate}
            currentUser={currentUser}
            error={passwordError}
        />
      )}

      <ConfirmationModal 
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          message={confirmModal.message}
          onConfirm={confirmModal.onConfirm}
          onCancel={closeConfirm}
          isDestructive={confirmModal.isDestructive}
      />
    </div>
  );
};

const SidebarItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; role: UserRole }> = ({ active, onClick, icon, label, role }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
      active 
      ? (role === 'admin' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-green-600 text-white shadow-lg shadow-green-900/20')
      : 'hover:bg-slate-700 hover:text-white'
    }`}
  >
    {icon}
    {label}
  </button>
);

export default App;