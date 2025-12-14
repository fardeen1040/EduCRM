import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Lead } from '../types';
import { Users, PhoneCall, CheckCircle, TrendingUp, Bell, Clock, Calendar, ChevronRight } from 'lucide-react';

interface DashboardProps {
  leads: Lead[];
  onLeadClick?: (lead: Lead) => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ffc658'];

export const Dashboard: React.FC<DashboardProps> = ({ leads, onLeadClick }) => {
  // Compute Stats
  const totalLeads = leads.length;
  const enrolled = leads.filter(l => l.status === 'Enrolled').length;
  const interested = leads.filter(l => l.status === 'Interested').length;
  const conversionRate = totalLeads > 0 ? ((enrolled / totalLeads) * 100).toFixed(1) : '0';

  // Chart Data: Status Distribution
  const statusData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach(l => { counts[l.status] = (counts[l.status] || 0) + 1; });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [leads]);

  // Chart Data: Course Popularity
  const courseData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach(l => { counts[l.course] = (counts[l.course] || 0) + 1; });
    return Object.keys(counts).map(key => ({ name: key, leads: counts[key] })).sort((a,b) => b.leads - a.leads).slice(0, 5);
  }, [leads]);

  // Upcoming Reminders
  const reminders = React.useMemo(() => {
      return leads
        .filter(l => l.reminder)
        .sort((a, b) => new Date(a.reminder!).getTime() - new Date(b.reminder!).getTime())
        .slice(0, 5);
  }, [leads]);

  return (
    <div className="space-y-6 animate-fade-in p-2 sm:p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Leads" value={totalLeads} icon={<Users size={24} className="text-blue-600" />} color="bg-blue-50 border-blue-200" />
        <StatCard title="Enrolled Students" value={enrolled} icon={<CheckCircle size={24} className="text-green-600" />} color="bg-green-50 border-green-200" />
        <StatCard title="Interested Prospects" value={interested} icon={<TrendingUp size={24} className="text-amber-600" />} color="bg-amber-50 border-amber-200" />
        <StatCard title="Conversion Rate" value={`${conversionRate}%`} icon={<PhoneCall size={24} className="text-purple-600" />} color="bg-purple-50 border-purple-200" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Courses */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Top Courses</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseData}>
                <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} height={40} angle={-15} textAnchor="end" />
                <YAxis allowDecimals={false} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="leads" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Reminders */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Bell size={20} className="text-amber-500" /> Upcoming Reminders
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3">
                {reminders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400">
                        <Calendar size={32} className="mb-2 opacity-50" />
                        <p className="text-sm">No reminders scheduled</p>
                    </div>
                ) : (
                    reminders.map(lead => {
                        const date = new Date(lead.reminder!);
                        const isOverdue = date < new Date();
                        return (
                            <div 
                                key={lead.id} 
                                onClick={() => onLeadClick?.(lead)}
                                className={`p-3 rounded-lg border flex flex-col gap-1 cursor-pointer transition-all hover:shadow-md group ${isOverdue ? 'bg-red-50 border-red-100' : 'bg-slate-50 border-slate-100'}`}
                            >
                                <div className="flex justify-between items-start">
                                    <span className="font-semibold text-slate-800 text-sm group-hover:text-blue-600 transition-colors flex items-center gap-1">
                                        {lead.name}
                                        <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${isOverdue ? 'bg-red-200 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {isOverdue ? 'Overdue' : 'Scheduled'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <Clock size={12} />
                                    <span>{date.toLocaleDateString()} at {date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                <div className="text-xs text-slate-400 mt-1">Course: {lead.course}</div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className={`p-6 rounded-xl border ${color} shadow-sm flex items-center justify-between`}>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
    </div>
    <div className="p-3 bg-white rounded-lg shadow-sm">
      {icon}
    </div>
  </div>
);