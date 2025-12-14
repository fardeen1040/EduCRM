import React, { useState, useMemo } from 'react';
import { User, SalaryRecord } from '../types';
import { Banknote, Download, CheckCircle2, AlertCircle, Plus, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';

interface SalaryPanelProps {
  currentUser: User;
  users: User[];
  salaries: SalaryRecord[];
  onUpdateSalary: (record: SalaryRecord) => void;
  onGenerateSlip: (userId: string, month: string) => void;
  onMarkPaid: (recordId: string) => void;
}

export const SalaryPanel: React.FC<SalaryPanelProps> = ({
  currentUser,
  users,
  salaries,
  onUpdateSalary,
  onGenerateSlip,
  onMarkPaid
}) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [sortConfig, setSortConfig] = useState<{ key: 'month' | 'total'; direction: 'asc' | 'desc' }>({ 
    key: 'month', 
    direction: 'desc' 
  });

  const isAdmin = currentUser.role === 'admin';

  // For Admin: Show all users and their salary status for the selected month
  const salaryTableData = useMemo(() => {
    if (!isAdmin) return [];
    
    return users.map(user => {
      let record = salaries.find(s => s.userId === user.id && s.month === selectedMonth);
      return { user, record };
    });
  }, [users, salaries, selectedMonth, isAdmin]);

  // For User: Show their own salary history with sorting
  const mySalaries = useMemo(() => {
    const userSalaries = salaries.filter(s => s.userId === currentUser.id);
    
    return userSalaries.sort((a, b) => {
      if (sortConfig.key === 'total') {
        return sortConfig.direction === 'asc' ? a.total - b.total : b.total - a.total;
      }
      // Default to month sorting
      return sortConfig.direction === 'asc' 
        ? a.month.localeCompare(b.month) 
        : b.month.localeCompare(a.month);
    });
  }, [salaries, currentUser, sortConfig]);

  const handleValueChange = (record: SalaryRecord, field: 'bonus' | 'deductions', value: string) => {
    const numVal = parseFloat(value) || 0;
    const updatedRecord = {
        ...record,
        [field]: numVal,
        total: record.baseAmount + (field === 'bonus' ? numVal : record.bonus) - (field === 'deductions' ? numVal : record.deductions)
    };
    onUpdateSalary(updatedRecord);
  };

  const toggleSort = (key: 'month' | 'total') => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
         <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Banknote className="text-green-600" /> 
                {isAdmin ? 'Payroll Management' : 'My Salary Slips'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
                {isAdmin ? 'Manage salaries, bonuses, and deductions.' : 'View your monthly payslips and payment status.'}
            </p>
         </div>
         
         {isAdmin && (
             <div>
                 <label className="text-xs font-semibold text-slate-500 mr-2">Select Month</label>
                 <input 
                    type="month" 
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                 />
             </div>
         )}
      </div>

      {isAdmin ? (
        // Admin View
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                            <th className="px-6 py-4">Employee</th>
                            <th className="px-6 py-4">Base Salary</th>
                            <th className="px-6 py-4 w-32">Bonus (₹)</th>
                            <th className="px-6 py-4 w-32">Deduction (₹)</th>
                            <th className="px-6 py-4">Net Pay (₹)</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {salaryTableData.map(({ user, record }) => (
                            <tr key={user.id} className="hover:bg-slate-50 group">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-slate-800">{user.name}</div>
                                    <div className="text-xs text-slate-400 capitalize">{user.role}</div>
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                    ₹{user.baseSalary.toLocaleString()}
                                </td>
                                {record ? (
                                    <>
                                        <td className="px-6 py-4">
                                            <input 
                                                type="number"
                                                value={record.bonus}
                                                onChange={(e) => handleValueChange(record, 'bonus', e.target.value)}
                                                disabled={record.status === 'Paid'}
                                                className="w-24 px-2 py-1 border border-slate-200 rounded text-right focus:border-blue-500 outline-none disabled:bg-slate-50"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <input 
                                                type="number"
                                                value={record.deductions}
                                                onChange={(e) => handleValueChange(record, 'deductions', e.target.value)}
                                                disabled={record.status === 'Paid'}
                                                className="w-24 px-2 py-1 border border-slate-200 rounded text-right focus:border-blue-500 outline-none disabled:bg-slate-50"
                                            />
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-800">
                                            ₹{record.total.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={record.status} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {record.status === 'Pending' ? (
                                                <button 
                                                    onClick={() => onMarkPaid(record.id)}
                                                    className="px-3 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                                                >
                                                    Mark Paid
                                                </button>
                                            ) : (
                                                <span className="text-xs text-slate-400 flex items-center justify-end gap-1">
                                                    <CheckCircle2 size={14} /> Paid on {new Date(record.paymentDate!).toLocaleDateString()}
                                                </span>
                                            )}
                                        </td>
                                    </>
                                ) : (
                                    <td colSpan={5} className="px-6 py-4 text-center">
                                        <button 
                                            onClick={() => onGenerateSlip(user.id, selectedMonth)}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1 mx-auto"
                                        >
                                            <Plus size={16} /> Generate Slip
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      ) : (
        // Employee View
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                            <th 
                                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                                onClick={() => toggleSort('month')}
                            >
                                <div className="flex items-center gap-1">
                                    Month
                                    {sortConfig.key === 'month' ? (
                                        sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                                    ) : (
                                        <ArrowUpDown size={14} className="opacity-0 group-hover:opacity-30 transition-opacity" />
                                    )}
                                </div>
                            </th>
                            <th className="px-6 py-4">Base Salary</th>
                            <th className="px-6 py-4 text-green-600">Bonus</th>
                            <th className="px-6 py-4 text-red-600">Deductions</th>
                            <th 
                                className="px-6 py-4 font-bold cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                                onClick={() => toggleSort('total')}
                            >
                                <div className="flex items-center gap-1">
                                    Net Pay
                                    {sortConfig.key === 'total' ? (
                                        sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                                    ) : (
                                        <ArrowUpDown size={14} className="opacity-0 group-hover:opacity-30 transition-opacity" />
                                    )}
                                </div>
                            </th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {mySalaries.length === 0 ? (
                            <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">No salary records found.</td></tr>
                        ) : (
                            mySalaries.map(record => (
                                <tr key={record.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-700">
                                        {new Date(record.month + "-01").toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                    </td>
                                    <td className="px-6 py-4">₹{record.baseAmount.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-green-600">+₹{record.bonus.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-red-600">-₹{record.deductions.toLocaleString()}</td>
                                    <td className="px-6 py-4 font-bold text-slate-800">₹{record.total.toLocaleString()}</td>
                                    <td className="px-6 py-4"><StatusBadge status={record.status} /></td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-slate-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors">
                                            <Download size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border flex items-center gap-1 w-fit ${
            status === 'Paid' 
            ? 'bg-green-100 text-green-700 border-green-200' 
            : 'bg-amber-100 text-amber-700 border-amber-200'
        }`}>
            {status === 'Paid' ? <CheckCircle2 size={12}/> : <AlertCircle size={12}/>}
            {status}
        </span>
    );
};