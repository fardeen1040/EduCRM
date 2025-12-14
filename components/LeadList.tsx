import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Lead, User } from '../types';
import { Search, Filter, Phone, Eye, CalendarClock, BookOpen, MapPin, User as UserIcon, Download, Trash2, Pencil, Upload, PhoneOutgoing, CheckSquare, Square, Bell } from 'lucide-react';

interface LeadListProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onEditLead: (lead: Lead) => void;
  onImportLeads?: (leads: Lead[]) => void;
  onBulkDelete?: (ids: string[]) => void;
  users?: User[];
  showAssignment?: boolean;
}

export const LeadList: React.FC<LeadListProps> = ({ leads, onSelectLead, onDeleteLead, onEditLead, onImportLeads, onBulkDelete, users = [], showAssignment = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [courseFilter, setCourseFilter] = useState<string>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [outcomeFilter, setOutcomeFilter] = useState<string>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync selectedIds with leads to prevent keeping IDs of deleted leads
  useEffect(() => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      let changed = false;
      // Remove IDs that no longer exist in the leads list
      Array.from(prev).forEach(id => {
        if (!leads.find(l => l.id === id)) {
          next.delete(id);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [leads]);

  // Derive unique values for dropdowns
  const uniqueCourses = useMemo(() => Array.from(new Set(leads.map(l => l.course))).sort(), [leads]);
  const uniqueStates = useMemo(() => Array.from(new Set(leads.map(l => l.state))).sort(), [leads]);

  const filteredLeads = leads.filter(lead => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = lead.name.toLowerCase().includes(s) || 
                          lead.phone.includes(s) || 
                          lead.email.toLowerCase().includes(s) ||
                          lead.course.toLowerCase().includes(s) ||
                          (lead.college && lead.college.toLowerCase().includes(s));
    
    const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
    const matchesCourse = courseFilter === 'All' || lead.course === courseFilter;
    const matchesState = stateFilter === 'All' || lead.state === stateFilter;
    const matchesOutcome = outcomeFilter === 'All' || lead.lastCallOutcome === outcomeFilter;

    return matchesSearch && matchesStatus && matchesCourse && matchesState && matchesOutcome;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setCourseFilter('All');
    setStateFilter('All');
    setOutcomeFilter('All');
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredLeads.length && filteredLeads.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredLeads.map(l => l.id)));
    }
  };

  const handleSelectOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkDelete = () => {
      if (onBulkDelete && selectedIds.size > 0) {
          onBulkDelete(Array.from(selectedIds));
          setSelectedIds(new Set());
      }
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Phone', 'Email', 'College', 'Course', 'State', 'Status', 'Created At', 'Last Call', 'Last Outcome', 'Assigned To', 'Notes'];
    
    const leadsToExport = selectedIds.size > 0 
        ? filteredLeads.filter(l => selectedIds.has(l.id))
        : filteredLeads;

    const csvContent = [
      headers.join(','),
      ...leadsToExport.map(lead => {
        const assignedName = getUserName(lead.assignedTo);
        return [
          `"${lead.id}"`,
          `"${lead.name}"`,
          `"${lead.phone}"`,
          `"${lead.email}"`,
          `"${lead.college || ''}"`,
          `"${lead.course}"`,
          `"${lead.state}"`,
          `"${lead.status}"`,
          `"${new Date(lead.createdAt).toLocaleDateString()}"`,
          `"${lead.lastCallDate ? new Date(lead.lastCallDate).toLocaleDateString() : 'Never'}"`,
          `"${lead.lastCallOutcome || ''}"`,
          `"${assignedName}"`,
          `"${(lead.notes || '').replace(/"/g, '""')}"` // Escape quotes in notes
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportLeads) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (!text) return;
        
        const lines = text.split('\n');
        // Simple CSV Parsing (Assumes Header Row)
        // Expected format: Name,Phone,Email,College,Course,State
        
        const newLeads: Lead[] = [];
        // Skip header row
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            const cols = line.split(',').map(c => c.replace(/^"|"$/g, '').trim());
            
            if (cols.length >= 2) { // Minimum Name & Phone
                newLeads.push({
                    id: Math.random().toString(36).substr(2, 9),
                    name: cols[0] || 'Unknown',
                    phone: cols[1] || '',
                    email: cols[2] || '',
                    college: cols[3] || '',
                    course: cols[4] || 'General',
                    state: cols[5] || 'Unknown',
                    status: 'New',
                    createdAt: new Date().toISOString(),
                    assignedTo: users[0]?.id || 'admin_01' // Default assign to first user/admin
                });
            }
        }
        
        if (newLeads.length > 0) {
            onImportLeads(newLeads);
            alert(`Successfully imported ${newLeads.length} leads.`);
        } else {
            alert('No valid leads found in CSV.');
        }
        
        if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const isAllSelected = filteredLeads.length > 0 && selectedIds.size === filteredLeads.length;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4">
        
        {/* Search Bar */}
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, college, phone, email, or course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Filter Grid - Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            
            {/* Status Filter */}
            <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">Status</label>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm text-slate-700 appearance-none"
                    >
                        <option value="All">All Statuses</option>
                        <option value="New">New</option>
                        <option value="Attempted">Attempted</option>
                        <option value="Connected">Connected</option>
                        <option value="Interested">Interested</option>
                        <option value="Enrolled">Enrolled</option>
                        <option value="Cold">Cold</option>
                    </select>
                </div>
            </div>

             {/* Call Outcome Filter */}
             <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">Call Outcome</label>
                <div className="relative">
                    <PhoneOutgoing className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                        value={outcomeFilter}
                        onChange={(e) => setOutcomeFilter(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm text-slate-700 appearance-none"
                    >
                        <option value="All">All Outcomes</option>
                        <option value="Connected">Connected</option>
                        <option value="No Answer">No Answer</option>
                        <option value="Busy">Busy</option>
                        <option value="Left Voicemail">Voicemail</option>
                    </select>
                </div>
            </div>

            {/* Course Filter */}
            <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">Course</label>
                <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                        value={courseFilter}
                        onChange={(e) => setCourseFilter(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm text-slate-700 appearance-none"
                    >
                        <option value="All">All Courses</option>
                        {uniqueCourses.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* State Filter */}
            <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">State</label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                        value={stateFilter}
                        onChange={(e) => setStateFilter(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm text-slate-700 appearance-none"
                    >
                        <option value="All">All States</option>
                        {uniqueStates.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-end gap-2">
                {selectedIds.size > 0 && onBulkDelete ? (
                    <button 
                        onClick={handleBulkDelete}
                        className="flex-1 py-2 px-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shadow-sm h-[38px] flex items-center justify-center gap-1 whitespace-nowrap"
                        title="Delete Selected"
                    >
                        <Trash2 size={16} /> Delete ({selectedIds.size})
                    </button>
                ) : (
                    <>
                    {showAssignment && (
                        <>
                            <input 
                                type="file" 
                                accept=".csv" 
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="flex-1 py-2 px-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm h-[38px] flex items-center justify-center gap-1"
                                title="Import"
                            >
                                <Upload size={16} />
                            </button>
                        </>
                    )}
                    <button 
                        onClick={handleExportCSV}
                        className="flex-1 py-2 px-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors shadow-sm h-[38px] flex items-center justify-center gap-1"
                        title="Export"
                    >
                        <Download size={16} />
                    </button>
                    </>
                )}
                <button 
                    onClick={clearFilters}
                    className="flex-1 py-2 px-2 text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 h-[38px] whitespace-nowrap"
                >
                    Clear
                </button>
            </div>
        </div>
      </div>

      {/* Table - Responsive */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 sm:px-6 sm:py-4 w-10">
                    <button onClick={handleSelectAll} className="text-slate-400 hover:text-slate-600 flex items-center">
                        {isAllSelected ? <CheckSquare size={18} className="text-blue-600" /> : <Square size={18} />}
                    </button>
                </th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student Name</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Course</th>
                <th className="hidden lg:table-cell px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">College</th>
                <th className="hidden md:table-cell px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">State</th>
                {showAssignment && <th className="hidden lg:table-cell px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Counselor</th>}
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className={`hidden ${showAssignment ? 'xl:table-cell' : 'xl:table-cell'} px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider`}>Last Call</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length === 0 ? (
                 <tr>
                    <td colSpan={showAssignment ? 9 : 8} className="px-6 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                            <Search size={32} className="opacity-20" />
                            <p>No leads found matching your criteria.</p>
                            <button onClick={clearFilters} className="text-blue-600 hover:underline text-sm">Clear filters</button>
                        </div>
                    </td>
                 </tr>
              ) : (
                filteredLeads.map((lead) => (
                    <tr 
                        key={lead.id} 
                        onClick={() => onSelectLead(lead)}
                        className={`hover:bg-slate-50 transition-colors group cursor-pointer ${selectedIds.has(lead.id) ? 'bg-blue-50/50' : ''}`}
                    >
                    <td className="px-4 py-3 sm:px-6 sm:py-4">
                        <button onClick={(e) => { e.stopPropagation(); handleSelectOne(lead.id); }} className="text-slate-400 hover:text-blue-600 flex items-center">
                             {selectedIds.has(lead.id) ? <CheckSquare size={18} className="text-blue-600" /> : <Square size={18} />}
                        </button>
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4">
                        <div className="flex flex-col">
                        <span className="font-medium text-slate-800 text-sm sm:text-base flex items-center gap-1.5">
                            {lead.name}
                            {lead.reminder && <Bell size={12} className="text-amber-500" fill="currentColor" />}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <Phone size={10} /> {lead.phone}
                        </span>
                        </div>
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4 text-sm text-slate-600">
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium whitespace-nowrap">{lead.course}</span>
                    </td>
                    <td className="hidden lg:table-cell px-6 py-4 text-sm text-slate-600">{lead.college || '-'}</td>
                    <td className="hidden md:table-cell px-6 py-4 text-sm text-slate-600">{lead.state}</td>
                    
                    {showAssignment && (
                        <td className="hidden lg:table-cell px-6 py-4 text-sm text-slate-600">
                            <div className="flex items-center gap-1.5">
                                <UserIcon size={14} className="text-slate-400" />
                                {getUserName(lead.assignedTo)}
                            </div>
                        </td>
                    )}

                    <td className="px-4 py-3 sm:px-6 sm:py-4">
                        <StatusBadge status={lead.status} />
                    </td>
                    <td className={`hidden ${showAssignment ? 'xl:table-cell' : 'xl:table-cell'} px-6 py-4 text-sm text-slate-500`}>
                        <div className="flex flex-col">
                           <div className="flex items-center gap-1.5">
                               <CalendarClock size={14} className={lead.lastCallDate ? "text-slate-400" : "text-slate-300"} />
                               {lead.lastCallDate ? new Date(lead.lastCallDate).toLocaleDateString() : 'Never'}
                           </div>
                           {lead.lastCallOutcome && (
                               <span className={`text-[10px] mt-0.5 px-1.5 py-0.5 rounded-full w-fit ${
                                   lead.lastCallOutcome === 'Connected' ? 'bg-green-50 text-green-600' :
                                   lead.lastCallOutcome === 'No Answer' ? 'bg-red-50 text-red-600' :
                                   'bg-amber-50 text-amber-600'
                               }`}>
                                   {lead.lastCallOutcome}
                               </span>
                           )}
                        </div>
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                            <button 
                                onClick={(e) => { e.stopPropagation(); onEditLead(lead); }}
                                className="text-slate-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors"
                                title="Edit Lead"
                            >
                                <Pencil size={18} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onDeleteLead(lead.id); }}
                                className="text-slate-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                                title="Delete Lead"
                            >
                                <Trash2 size={18} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onSelectLead(lead); }}
                                className="text-slate-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors"
                                title="View Details"
                            >
                                <Eye size={18} />
                            </button>
                        </div>
                    </td>
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
            <span>Showing {filteredLeads.length} of {leads.length} students</span>
            <span>{selectedIds.size > 0 ? `${selectedIds.size} selected` : ''}</span>
        </div>
      </div>
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    'New': 'bg-blue-100 text-blue-700 border-blue-200',
    'Attempted': 'bg-yellow-100 text-yellow-700 border-yellow-200',
    'Connected': 'bg-indigo-100 text-indigo-700 border-indigo-200',
    'Interested': 'bg-amber-100 text-amber-700 border-amber-200',
    'Enrolled': 'bg-green-100 text-green-700 border-green-200',
    'Cold': 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || styles['Cold']}`}>
      {status}
    </span>
  );
};