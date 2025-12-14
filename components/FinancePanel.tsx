import React, { useState, useMemo } from 'react';
import { FinanceRecord, TransactionType } from '../types';
import { Wallet, TrendingUp, TrendingDown, Plus, DollarSign, ArrowUpRight, Pencil, Trash2, X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

interface FinancePanelProps {
  records: FinanceRecord[];
  onAddTransaction: (transaction: Omit<FinanceRecord, 'id'>) => void;
  onUpdateTransaction: (transaction: FinanceRecord) => void;
  onDeleteTransaction: (id: string) => void;
}

const COLORS = {
    Income: '#10b981', // Emerald 500
    Expense: '#ef4444', // Red 500
};

export const FinancePanel: React.FC<FinancePanelProps> = ({ records, onAddTransaction, onUpdateTransaction, onDeleteTransaction }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<'All' | 'Income' | 'Expense'>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'Income' as TransactionType,
    category: 'Student Fees',
    date: new Date().toISOString().split('T')[0]
  });

  // Calculations
  const totalIncome = records.filter(r => r.type === 'Income').reduce((sum, r) => sum + r.amount, 0);
  const totalExpense = records.filter(r => r.type === 'Expense').reduce((sum, r) => sum + r.amount, 0);
  const currentBalance = totalIncome - totalExpense;

  // Chart Data
  const pieData = [
    { name: 'Income', value: totalIncome },
    { name: 'Expense', value: totalExpense }
  ];

  const sortedRecords = useMemo(() => {
    return [...records]
        .filter(r => filterType === 'All' || r.type === filterType)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, filterType]);

  const resetForm = () => {
    setFormData({
        description: '',
        amount: '',
        type: 'Income',
        category: 'Student Fees',
        date: new Date().toISOString().split('T')[0]
    });
    setEditingId(null);
  };

  const handleOpenAdd = () => {
      resetForm();
      setIsModalOpen(true);
  };

  const handleEdit = (record: FinanceRecord) => {
      setFormData({
          description: record.description,
          amount: record.amount.toString(),
          type: record.type,
          category: record.category,
          date: record.date.split('T')[0]
      });
      setEditingId(record.id);
      setIsModalOpen(true);
  };

  const handleEditCapital = () => {
    // Find capital record (Opening Balance)
    const capitalRecord = records.find(r => r.category === 'Capital') || records.find(r => r.description.toLowerCase().includes('initial capital'));
    
    if (capitalRecord) {
        handleEdit(capitalRecord);
    } else {
        // If no capital record exists, prepare to add one
        setFormData({
          description: 'Initial Capital / Opening Balance',
          amount: '',
          type: 'Income',
          category: 'Capital',
          date: new Date().toISOString().split('T')[0]
        });
        setEditingId(null);
        setIsModalOpen(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
        description: formData.description,
        amount: parseFloat(formData.amount),
        type: formData.type,
        category: formData.category,
        date: new Date(formData.date).toISOString()
    };

    if (editingId) {
        onUpdateTransaction({ ...payload, id: editingId });
    } else {
        onAddTransaction(payload);
    }
    
    setIsModalOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header & Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Balance Card */}
          <div className="md:col-span-3 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-24 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
             
             <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <p className="text-slate-400 font-medium mb-1 flex items-center gap-2"><Wallet size={18}/> Current Account Balance</p>
                    <div className="flex items-center gap-3">
                        <div className="relative cursor-pointer" onClick={handleEditCapital} title="Click to update opening balance">
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight hover:text-emerald-400 transition-colors">
                                ₹{currentBalance.toLocaleString()}
                            </h1>
                            <div className="absolute -right-6 top-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Pencil size={16} className="text-slate-400" />
                            </div>
                        </div>
                    </div>
                    <p className="text-sm text-slate-400 mt-2">Available funds for operations</p>
                </div>
                <button 
                    onClick={handleOpenAdd}
                    className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-900/20 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                    <Plus size={20} /> Add Funds / Record Income
                </button>
             </div>
          </div>

          {/* Income Summary */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                  <p className="text-sm text-slate-500 font-medium">Total Income</p>
                  <h3 className="text-2xl font-bold text-emerald-600 mt-1">₹{totalIncome.toLocaleString()}</h3>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                  <TrendingUp size={24} />
              </div>
          </div>

          {/* Expense Summary */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                  <p className="text-sm text-slate-500 font-medium">Total Expenses</p>
                  <h3 className="text-2xl font-bold text-red-600 mt-1">₹{totalExpense.toLocaleString()}</h3>
              </div>
              <div className="p-3 bg-red-50 rounded-lg text-red-600">
                  <TrendingDown size={24} />
              </div>
          </div>
          
           {/* Net Profit Summary */}
           <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                  <p className="text-sm text-slate-500 font-medium">Net Flow</p>
                  <h3 className={`text-2xl font-bold mt-1 ${currentBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                    {currentBalance >= 0 ? '+' : ''}₹{currentBalance.toLocaleString()}
                  </h3>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                  <DollarSign size={24} />
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Transactions List */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><ArrowUpRight size={18} className="text-slate-400"/> Recent Transactions</h3>
                  <div className="flex bg-white rounded-lg border border-slate-200 p-0.5">
                      <button 
                        onClick={() => setFilterType('All')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterType === 'All' ? 'bg-slate-100 text-slate-800' : 'text-slate-500'}`}
                      >
                          All
                      </button>
                      <button 
                        onClick={() => setFilterType('Income')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterType === 'Income' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500'}`}
                      >
                          Income
                      </button>
                      <button 
                        onClick={() => setFilterType('Expense')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterType === 'Expense' ? 'bg-red-50 text-red-700' : 'text-slate-500'}`}
                      >
                          Expense
                      </button>
                  </div>
              </div>
              <div className="overflow-y-auto max-h-[500px]">
                  {sortedRecords.length === 0 ? (
                      <div className="p-10 text-center text-slate-400">
                          <p>No transactions found.</p>
                      </div>
                  ) : (
                      <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0">
                              <tr>
                                  <th className="px-5 py-3">Description</th>
                                  <th className="px-5 py-3">Category</th>
                                  <th className="px-5 py-3">Date</th>
                                  <th className="px-5 py-3 text-right">Amount</th>
                                  <th className="px-5 py-3 text-right">Actions</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                              {sortedRecords.map(record => (
                                  <tr key={record.id} className="hover:bg-slate-50 group">
                                      <td className="px-5 py-3">
                                          <div className="font-medium text-slate-800">{record.description}</div>
                                          {record.referenceId && <div className="text-xs text-slate-400 font-mono">Ref: {record.referenceId}</div>}
                                      </td>
                                      <td className="px-5 py-3 text-slate-500">
                                          <span className="px-2 py-1 rounded bg-slate-100 text-xs">{record.category}</span>
                                      </td>
                                      <td className="px-5 py-3 text-slate-500">
                                          {new Date(record.date).toLocaleDateString()}
                                      </td>
                                      <td className={`px-5 py-3 text-right font-bold ${record.type === 'Income' ? 'text-emerald-600' : 'text-red-600'}`}>
                                          {record.type === 'Income' ? '+' : '-'}₹{record.amount.toLocaleString()}
                                      </td>
                                      <td className="px-5 py-3 text-right">
                                         <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                             <button 
                                                onClick={(e) => { e.stopPropagation(); handleEdit(record); }}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                title="Edit"
                                             >
                                                 <Pencil size={16} />
                                             </button>
                                             <button 
                                                onClick={(e) => { e.stopPropagation(); onDeleteTransaction(record.id); }}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                title="Delete"
                                             >
                                                 <Trash2 size={16} />
                                             </button>
                                         </div>
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  )}
              </div>
          </div>

          {/* Mini Analytics */}
          <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-4 text-sm">Income vs Expense</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                <Cell fill={COLORS.Income} />
                                <Cell fill={COLORS.Expense} />
                            </Pie>
                            <RechartsTooltip />
                        </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-2">
                      <div className="flex items-center gap-1 text-xs text-slate-600">
                          <div className="w-3 h-3 rounded-full bg-emerald-500"></div> Income
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-600">
                          <div className="w-3 h-3 rounded-full bg-red-500"></div> Expense
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Add/Edit Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800">
                        {formData.category === 'Capital' ? 'Set Opening Balance' : (editingId ? 'Edit Transaction' : 'Add Transaction')}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Toggle Type - Hide if editing Capital */}
                    {formData.category !== 'Capital' && (
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button
                                type="button"
                                onClick={() => setFormData({...formData, type: 'Income', category: 'Student Fees'})}
                                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${formData.type === 'Income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <TrendingUp size={16} className="inline mr-1"/> Income
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({...formData, type: 'Expense', category: 'Office Supplies'})}
                                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${formData.type === 'Expense' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <TrendingDown size={16} className="inline mr-1"/> Expense
                            </button>
                        </div>
                    )}

                    {formData.category === 'Capital' && (
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-xs text-blue-700 mb-2">
                            Update the initial capital amount to adjust your starting available funds.
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Amount (₹)</label>
                        <input 
                            type="number" 
                            required
                            min="1"
                            value={formData.amount}
                            onChange={e => setFormData({...formData, amount: e.target.value})}
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-lg font-bold text-slate-800"
                            placeholder="0.00"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Description</label>
                        <input 
                            type="text" 
                            required
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                            placeholder={formData.type === 'Income' ? "e.g. Capital Injection, Student Fee" : "e.g. Rent, Electricity"}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Category</label>
                            {formData.category === 'Capital' ? (
                                <input 
                                    type="text" 
                                    disabled 
                                    value="Capital" 
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm"
                                />
                            ) : (
                                <select 
                                    value={formData.category}
                                    onChange={e => setFormData({...formData, category: e.target.value})}
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                                >
                                    {formData.type === 'Income' ? (
                                        <>
                                            <option value="Student Fees">Student Fees</option>
                                            <option value="Consultation">Consultation</option>
                                            <option value="Capital">Money Expansion (Capital)</option>
                                            <option value="Other">Other Income</option>
                                        </>
                                    ) : (
                                        <>
                                            <option value="Payroll">Payroll (Salaries)</option>
                                            <option value="Rent">Rent</option>
                                            <option value="Utilities">Utilities</option>
                                            <option value="Office Supplies">Office Supplies</option>
                                            <option value="Marketing">Marketing</option>
                                            <option value="Other">Other Expense</option>
                                        </>
                                    )}
                                </select>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Date</label>
                            <input 
                                type="date" 
                                required
                                value={formData.date}
                                onChange={e => setFormData({...formData, date: e.target.value})}
                                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button 
                            type="submit"
                            className={`w-full py-3 text-white rounded-xl font-bold shadow-lg transition-all flex justify-center items-center gap-2 ${formData.type === 'Income' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-red-600 hover:bg-red-700 shadow-red-200'}`}
                        >
                            {editingId ? <Pencil size={20} /> : (formData.type === 'Income' ? <Plus size={20} /> : <TrendingDown size={20} />)}
                            {editingId ? 'Update Transaction' : (formData.type === 'Income' ? 'Add Funds' : 'Record Expense')}
                        </button>
                    </div>

                </form>
            </div>
        </div>
      )}
    </div>
  );
};