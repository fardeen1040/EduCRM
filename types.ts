
export type LeadStatus = 'New' | 'Attempted' | 'Connected' | 'Interested' | 'Enrolled' | 'Cold';

export type UserRole = 'admin' | 'counselor';

export type CallOutcome = 'No Answer' | 'Busy' | 'Connected' | 'Left Voicemail';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  baseSalary: number; // Monthly Base Salary
  username: string;
  password: string;
}

export interface CallLog {
  id: string;
  leadId: string;
  timestamp: string; // ISO date string
  duration: string;
  notes: string;
  outcome: CallOutcome;
  aiSummary?: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  college?: string;
  course: string;
  state: string;
  status: LeadStatus;
  createdAt: string;
  lastCallDate?: string;
  lastCallOutcome?: CallOutcome;
  notes?: string;
  assignedTo: string; // ID of the counselor
  reminder?: string; // ISO date string for scheduled follow-up
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  interested: number;
  enrolled: number;
  callsToday: number;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Half Day' | 'Leave';

export type BreakType = 'Lunch' | 'Rest' | 'Other';

export interface BreakRecord {
  id: string;
  type: BreakType;
  startTime: string; // ISO string
  endTime?: string; // ISO string
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string; // ISO string
  checkOut?: string; // ISO string
  breaks?: BreakRecord[];
}

export interface AttendanceIssue {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  description: string;
  status: 'Pending' | 'Resolved';
  createdAt: string;
}

export interface SalaryRecord {
  id: string;
  userId: string;
  month: string; // YYYY-MM
  baseAmount: number;
  bonus: number;
  deductions: number;
  total: number;
  status: 'Paid' | 'Pending';
  paymentDate?: string;
}

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';
export type LeaveType = 'Sick' | 'Casual' | 'Earned' | 'Unpaid';

export interface LeaveRequest {
  id: string;
  userId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  type: LeaveType;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
}

export type TransactionType = 'Income' | 'Expense';

export interface FinanceRecord {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string; // e.g., 'Fees', 'Investment', 'Payroll', 'Office'
  date: string; // ISO date string
  referenceId?: string; // Link to student ID or Salary ID if applicable
}
